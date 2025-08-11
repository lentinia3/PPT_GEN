"""
AI Enhancement Service for PowerPoint Generator

Integrates with Gemini AI to provide advanced AI-powered features:
1. AI-Powered Narrative and Insight Generation
2. Intelligent Chart Selection and Recommendations
3. Dynamic Slide Layout Recommendations
4. Conversational Presentation Building

Implements all improvements from improvements.md with error handling,
caching, and performance optimizations.
"""

import asyncio
import json
import time
from typing import Dict, List, Any, Optional, Tuple
from functools import lru_cache
from datetime import datetime, timedelta
import hashlib

import google.generativeai as genai
import pandas as pd
from fastapi import HTTPException

from app.core.config import get_settings
from app.schemas.presentation import (
    AIInsightResponse, ChartRecommendationResponse,
    SlideLayoutRecommendation, ChartTypeEnum
)
from app.utils.logging import logger, log_ai_request, log_error_with_context


class RateLimiter:
    """Simple rate limiter for AI API calls"""
    
    def __init__(self, max_requests: int = 60, window_seconds: int = 60):
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.requests = []
    
    async def acquire(self):
        """Acquire rate limit slot, waiting if necessary"""
        now = time.time()
        
        # Remove old requests outside window
        self.requests = [req_time for req_time in self.requests 
                        if now - req_time < self.window_seconds]
        
        if len(self.requests) >= self.max_requests:
            # Wait until oldest request expires
            sleep_time = self.window_seconds - (now - self.requests[0]) + 0.1
            if sleep_time > 0:
                await asyncio.sleep(sleep_time)
                return await self.acquire()
        
        self.requests.append(now)


class AIEnhancerService:
    """
    AI Enhancement Service using Google Gemini
    
    Provides AI-powered content generation, chart recommendations,
    layout suggestions, and conversational processing for presentations.
    """
    
    def __init__(self):
        self.settings = get_settings()
        
        # Initialize Gemini
        if not self.settings.ai.gemini_api_key:
            raise ValueError("Gemini API key not provided")
            
        genai.configure(api_key=self.settings.ai.gemini_api_key)
        self.model = genai.GenerativeModel('gemini-pro')
        
        # Rate limiting
        self.rate_limiter = RateLimiter(
            self.settings.ai.rate_limit_requests,
            self.settings.ai.rate_limit_window
        )
        
        # Response cache
        self._cache = {}
        self._cache_ttl = timedelta(hours=1)
        
        logger.info("AIEnhancerService initialized with Gemini Pro")
    
    def _cache_key(self, prompt: str, **kwargs) -> str:
        """Generate cache key for request"""
        cache_data = {"prompt": prompt, **kwargs}
        cache_str = json.dumps(cache_data, sort_keys=True)
        return hashlib.md5(cache_str.encode()).hexdigest()
    
    def _get_cached_response(self, cache_key: str) -> Optional[Any]:
        """Get cached response if still valid"""
        if cache_key in self._cache:
            response, timestamp = self._cache[cache_key]
            if datetime.now() - timestamp < self._cache_ttl:
                return response
            else:
                del self._cache[cache_key]
        return None
    
    def _cache_response(self, cache_key: str, response: Any):
        """Cache response with timestamp"""
        self._cache[cache_key] = (response, datetime.now())
    
    async def _call_gemini(
        self, 
        prompt: str, 
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None
    ) -> str:
        """
        Make rate-limited call to Gemini API with error handling
        
        Args:
            prompt: Input prompt for AI
            temperature: Sampling temperature (0-1)
            max_tokens: Maximum tokens to generate
            
        Returns:
            AI response text
        """
        start_time = time.time()
        
        try:
            # Apply rate limiting
            await self.rate_limiter.acquire()
            
            # Configure generation parameters
            generation_config = genai.types.GenerationConfig(
                temperature=temperature or self.settings.ai.temperature,
                max_output_tokens=max_tokens or self.settings.ai.max_tokens
            )
            
            # Make API call
            response = await self.model.generate_content_async(
                prompt,
                generation_config=generation_config,
                request_options={'timeout': self.settings.ai.timeout}
            )
            
            if not response.text:
                raise ValueError("Empty response from Gemini API")
            
            duration = time.time() - start_time
            log_ai_request(prompt, "gemini-pro", len(response.text), duration)
            
            return response.text.strip()
            
        except Exception as e:
            duration = time.time() - start_time
            error_msg = f"Gemini API call failed: {str(e)}"
            log_error_with_context(e, {
                "prompt_preview": prompt[:100],
                "duration": duration
            })
            raise HTTPException(status_code=503, detail=error_msg)
    
    async def generate_insights(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate AI-powered narrative and insights from data
        
        Implementation of improvement #1: AI-Powered Narrative and Insight Generation
        
        Args:
            data: Business data to analyze
            
        Returns:
            Dictionary with AI-generated insights
        """
        cache_key = self._cache_key("insights", data=str(sorted(data.items())))
        cached_response = self._get_cached_response(cache_key)
        if cached_response:
            return cached_response
        
        # Create comprehensive prompt for insight generation
        prompt = f"""
        Analyze the following business data and provide comprehensive insights in JSON format:
        
        Data: {json.dumps(data, indent=2)}
        
        Generate the following insights:
        1. "executive_summary": A compelling 2-3 sentence summary for C-level executives highlighting the most critical findings
        2. "key_insights": A list of 3-5 specific, actionable insights with quantified impact where possible
        3. "recommendations": 2-3 strategic recommendations based on the data analysis
        4. "narrative": A cohesive story that connects the data points and explains trends or patterns
        5. "risk_factors": Potential risks or concerns identified in the data
        6. "opportunities": Growth opportunities or positive trends discovered
        7. "confidence_level": Your confidence in these insights (0.0-1.0)
        
        Focus on business value and actionable intelligence. Use specific numbers and percentages from the data.
        Ensure the response is valid JSON format.
        """
        
        try:
            response_text = await self._call_gemini(prompt, temperature=0.7)
            
            # Parse JSON response
            insights = json.loads(response_text)
            
            # Validate required fields
            required_fields = ["executive_summary", "key_insights", "recommendations", "narrative"]
            for field in required_fields:
                if field not in insights:
                    insights[field] = f"Analysis for {field} not available"
            
            # Add metadata
            insights["generated_at"] = datetime.now().isoformat()
            insights["ai_model"] = "gemini-pro"
            
            # Cache the response
            self._cache_response(cache_key, insights)
            
            return insights
            
        except json.JSONDecodeError as e:
            logger.error(f"Failed to parse AI insights JSON: {e}")
            # Return fallback insights
            return {
                "executive_summary": "Data analysis completed with mixed results requiring further review.",
                "key_insights": ["Data patterns indicate standard business performance metrics"],
                "recommendations": ["Continue monitoring key performance indicators"],
                "narrative": "The provided data shows typical business metrics that warrant continued observation.",
                "error": "JSON parsing failed, using fallback insights"
            }
    
    async def recommend_visualization(
        self, 
        data_columns: List[str],
        sample_data: Optional[pd.DataFrame] = None,
        context_goal: str = "Show data effectively"
    ) -> ChartRecommendationResponse:
        """
        Intelligent chart selection based on data analysis
        
        Implementation of improvement #2: Intelligent Chart and Visualization Selection
        
        Args:
            data_columns: Available data columns
            sample_data: Sample of the actual data
            context_goal: User's visualization goal
            
        Returns:
            Chart recommendation with rationale
        """
        cache_key = self._cache_key("chart_rec", 
                                   columns=str(data_columns),
                                   goal=context_goal)
        cached_response = self._get_cached_response(cache_key)
        if cached_response:
            return ChartRecommendationResponse(**cached_response)
        
        # Analyze data characteristics
        data_analysis = self._analyze_data_characteristics(data_columns, sample_data)
        
        prompt = f"""
        As a data visualization expert, recommend the best chart type for this data.
        
        Available columns: {data_columns}
        Data characteristics: {json.dumps(data_analysis, indent=2)}
        User goal: "{context_goal}"
        
        Consider:
        - Data types (numerical, categorical, temporal)
        - Number of variables
        - Data distribution and relationships
        - Best practices for the intended goal
        
        Provide your response in JSON format:
        {{
            "chart_type": "bar|line|pie|scatter|heatmap|combo",
            "data_columns": ["column1", "column2"],
            "title": "Descriptive, insight-driven title",
            "rationale": "Detailed explanation of why this chart type is optimal",
            "confidence_score": 0.95,
            "alternative_options": [
                {{
                    "chart_type": "alternative_type",
                    "reason": "Why this could also work",
                    "confidence": 0.75
                }}
            ]
        }}
        
        Choose the most effective visualization that clearly communicates insights.
        """
        
        try:
            response_text = await self._call_gemini(prompt, temperature=0.3)
            recommendation_data = json.loads(response_text)
            
            # Validate chart type
            valid_chart_types = [ct.value for ct in ChartTypeEnum]
            if recommendation_data.get("chart_type") not in valid_chart_types:
                recommendation_data["chart_type"] = "bar"  # Default fallback
            
            # Ensure required fields
            recommendation_data.setdefault("confidence_score", 0.8)
            recommendation_data.setdefault("alternative_options", [])
            
            # Cache and return
            self._cache_response(cache_key, recommendation_data)
            return ChartRecommendationResponse(**recommendation_data)
            
        except (json.JSONDecodeError, Exception) as e:
            logger.error(f"Chart recommendation failed: {e}")
            # Return sensible default
            return ChartRecommendationResponse(
                chart_type=ChartTypeEnum.BAR,
                data_columns=data_columns[:2] if len(data_columns) >= 2 else data_columns,
                title=f"Analysis of {', '.join(data_columns[:2])}",
                rationale="Default bar chart selected due to analysis error",
                confidence_score=0.5
            )
    
    async def choose_slide_layout(
        self, 
        content_to_place: Dict[str, Any]
    ) -> SlideLayoutRecommendation:
        """
        Dynamic slide layout selection based on content
        
        Implementation of improvement #3: Dynamic and Adaptive Slide Layouts
        
        Args:
            content_to_place: Content that will be placed on slide
            
        Returns:
            Layout recommendation with rationale
        """
        cache_key = self._cache_key("layout", content=str(sorted(content_to_place.items())))
        cached_response = self._get_cached_response(cache_key)
        if cached_response:
            return SlideLayoutRecommendation(**cached_response)
        
        # Analyze content characteristics
        content_analysis = {
            "title_length": len(content_to_place.get('title', '')),
            "has_bullet_points": 'bullet_points' in content_to_place,
            "bullet_count": len(content_to_place.get('bullet_points', [])),
            "has_image": any(key for key in content_to_place.keys() if 'image' in key.lower()),
            "has_chart": any(key for key in content_to_place.keys() if 'chart' in key.lower()),
            "has_table": any(key for key in content_to_place.keys() if 'table' in key.lower()),
            "content_density": sum(len(str(v)) for v in content_to_place.values()),
        }
        
        prompt = f"""
        As a presentation design expert, choose the optimal slide layout for this content.
        
        Content to place: {json.dumps(content_to_place, indent=2)}
        Content analysis: {json.dumps(content_analysis, indent=2)}
        
        Available layouts:
        - "title_only": For section breaks, single impactful statements
        - "title_and_content": Standard text content, moderate bullet points (3-5 items)
        - "two_column_text": Many bullet points, side-by-side comparisons, dense content
        - "image_right_with_text": Text with supporting image or chart on the right
        - "image_left_with_text": Image or chart on left with explanatory text
        - "full_image": Primarily visual content with minimal text overlay
        - "title_and_chart": Data visualization with title and brief explanation
        - "comparison_layout": Side-by-side comparisons or before/after content
        
        Provide your recommendation in JSON format:
        {{
            "layout_name": "chosen_layout",
            "rationale": "Detailed explanation of why this layout is optimal for the content",
            "content_fit_score": 0.95
        }}
        
        Consider visual hierarchy, content readability, and professional presentation standards.
        """
        
        try:
            response_text = await self._call_gemini(prompt, temperature=0.3)
            layout_data = json.loads(response_text)
            
            # Validate layout name
            valid_layouts = [
                "title_only", "title_and_content", "two_column_text",
                "image_right_with_text", "image_left_with_text", "full_image",
                "title_and_chart", "comparison_layout"
            ]
            
            if layout_data.get("layout_name") not in valid_layouts:
                layout_data["layout_name"] = "title_and_content"  # Default
            
            layout_data.setdefault("content_fit_score", 0.8)
            
            self._cache_response(cache_key, layout_data)
            return SlideLayoutRecommendation(**layout_data)
            
        except (json.JSONDecodeError, Exception) as e:
            logger.error(f"Layout recommendation failed: {e}")
            return SlideLayoutRecommendation(
                layout_name="title_and_content",
                rationale="Default layout selected due to analysis error",
                content_fit_score=0.5
            )
    
    async def parse_generation_request(self, prompt: str) -> Dict[str, Any]:
        """
        Parse natural language presentation request
        
        Implementation of improvement #4: Conversational Presentation Building
        
        Args:
            prompt: Natural language request
            
        Returns:
            Structured data extracted from prompt
        """
        cache_key = self._cache_key("parse_prompt", prompt=prompt)
        cached_response = self._get_cached_response(cache_key)
        if cached_response:
            return cached_response
        
        parsing_prompt = f"""
        Parse this natural language presentation request into structured data.
        
        User request: "{prompt}"
        
        Extract and return the following information in JSON format:
        {{
            "presentation_type": "report|analysis|pitch|update|review|custom",
            "company_name": "extracted company name or null",
            "time_period": "extracted time period (Q1, 2023, monthly, etc.) or null",
            "report_type": "performance|financial|sales|marketing|operations|custom",
            "key_topics": ["list", "of", "main", "topics"],
            "data_requirements": ["specific", "data", "points", "needed"],
            "title": "suggested presentation title",
            "urgency": "high|medium|low",
            "audience": "executives|team|clients|board|general",
            "style_preference": "formal|casual|creative|professional",
            "special_instructions": ["any", "specific", "requirements"]
        }}
        
        Be as specific as possible but use null for information that cannot be reliably extracted.
        Focus on actionable insights that can guide presentation generation.
        """
        
        try:
            response_text = await self._call_gemini(parsing_prompt, temperature=0.1)
            parsed_data = json.loads(response_text)
            
            # Add parsing metadata
            parsed_data["original_prompt"] = prompt
            parsed_data["parsed_at"] = datetime.now().isoformat()
            parsed_data["confidence"] = 0.8  # Could be enhanced with confidence scoring
            
            self._cache_response(cache_key, parsed_data)
            return parsed_data
            
        except (json.JSONDecodeError, Exception) as e:
            logger.error(f"Prompt parsing failed: {e}")
            # Return basic fallback
            return {
                "presentation_type": "custom",
                "title": "Generated Presentation",
                "report_type": "custom",
                "key_topics": ["analysis", "data", "insights"],
                "audience": "general",
                "style_preference": "professional",
                "original_prompt": prompt,
                "error": "Parsing failed, using defaults"
            }
    
    async def enhance_chart_title(
        self, 
        chart_data: Dict[str, Any], 
        context: str = ""
    ) -> str:
        """
        Generate compelling, insight-driven chart titles
        
        Args:
            chart_data: Chart data and configuration
            context: Additional context about the chart
            
        Returns:
            AI-enhanced chart title
        """
        cache_key = self._cache_key("chart_title", 
                                   data=str(sorted(chart_data.items())),
                                   context=context)
        cached_response = self._get_cached_response(cache_key)
        if cached_response:
            return cached_response
        
        prompt = f"""
        Create a compelling, insight-driven title for this chart.
        
        Chart data: {json.dumps(chart_data, indent=2)}
        Context: {context}
        
        Requirements:
        - Maximum 10 words
        - Action-oriented and highlight key finding
        - Professional business language
        - Should prompt audience to ask "why?" or "how?"
        - Avoid generic titles like "Sales Data" or "Performance Chart"
        
        Examples of good titles:
        - "Q3 Revenue Surged 47% Despite Market Headwinds"
        - "Customer Acquisition Costs Drop as Retention Rises"
        - "Product A Drives 80% of New Market Growth"
        
        Return only the title, no additional formatting or quotes.
        """
        
        try:
            title = await self._call_gemini(prompt, temperature=0.5)
            # Clean up the response
            title = title.strip().strip('"\'')
            
            # Fallback if too long
            if len(title.split()) > 12:
                title = " ".join(title.split()[:10]) + "..."
            
            self._cache_response(cache_key, title)
            return title
            
        except Exception as e:
            logger.error(f"Chart title enhancement failed: {e}")
            # Generate simple fallback
            if context:
                return f"Analysis: {context[:30]}..."
            return "Data Analysis"
    
    def _analyze_data_characteristics(
        self, 
        columns: List[str], 
        sample_data: Optional[pd.DataFrame] = None
    ) -> Dict[str, Any]:
        """Analyze data characteristics for chart recommendation"""
        analysis = {
            "column_count": len(columns),
            "column_names": columns,
            "inferred_types": {},
            "temporal_columns": [],
            "numeric_columns": [],
            "categorical_columns": [],
            "has_geographic_data": False,
        }
        
        # Infer types from column names
        for col in columns:
            col_lower = col.lower()
            if any(term in col_lower for term in ['date', 'time', 'year', 'month', 'quarter']):
                analysis["temporal_columns"].append(col)
                analysis["inferred_types"][col] = "temporal"
            elif any(term in col_lower for term in ['amount', 'count', 'total', 'sum', 'avg', 'revenue', 'cost', 'price']):
                analysis["numeric_columns"].append(col)
                analysis["inferred_types"][col] = "numeric"
            elif any(term in col_lower for term in ['country', 'state', 'city', 'region', 'location']):
                analysis["categorical_columns"].append(col)
                analysis["inferred_types"][col] = "geographic"
                analysis["has_geographic_data"] = True
            else:
                analysis["categorical_columns"].append(col)
                analysis["inferred_types"][col] = "categorical"
        
        # Enhanced analysis if sample data is available
        if sample_data is not None:
            for col in columns:
                if col in sample_data.columns:
                    dtype = sample_data[col].dtype
                    if pd.api.types.is_numeric_dtype(dtype):
                        analysis["inferred_types"][col] = "numeric"
                        if col not in analysis["numeric_columns"]:
                            analysis["numeric_columns"].append(col)
                    elif pd.api.types.is_datetime64_any_dtype(dtype):
                        analysis["inferred_types"][col] = "temporal"
                        if col not in analysis["temporal_columns"]:
                            analysis["temporal_columns"].append(col)
        
        return analysis
    
    async def health_check(self) -> Dict[str, Any]:
        """
        Perform health check of AI service
        
        Returns:
            Health status information
        """
        try:
            # Test API connectivity with simple request
            test_prompt = "Respond with 'OK' to confirm service availability."
            start_time = time.time()
            response = await self._call_gemini(test_prompt, temperature=0, max_tokens=10)
            response_time = time.time() - start_time
            
            return {
                "status": "healthy",
                "api_responsive": True,
                "response_time": response_time,
                "model": "gemini-pro",
                "cache_size": len(self._cache),
                "rate_limit_status": f"{len(self.rate_limiter.requests)}/{self.rate_limiter.max_requests}"
            }
            
        except Exception as e:
            return {
                "status": "unhealthy",
                "api_responsive": False,
                "error": str(e),
                "model": "gemini-pro",
                "cache_size": len(self._cache)
            }
    
    def clear_cache(self):
        """Clear the response cache"""
        self._cache.clear()
        logger.info("AI response cache cleared")
    
    def get_cache_stats(self) -> Dict[str, Any]:
        """Get cache statistics"""
        return {
            "cache_size": len(self._cache),
            "cache_ttl_hours": self._cache_ttl.total_seconds() / 3600,
            "rate_limit_window": self.rate_limiter.window_seconds,
            "rate_limit_max": self.rate_limiter.max_requests,
            "current_requests": len(self.rate_limiter.requests)
        }