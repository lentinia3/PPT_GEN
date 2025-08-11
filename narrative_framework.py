"""
AI-Powered Narrative Framework for Enterprise PowerPoint Generation
====================================================================
A comprehensive system for transforming raw data into compelling presentation narratives
"""

from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional, Tuple, Callable
from enum import Enum
import numpy as np
from datetime import datetime
import re


# ==================== CORE ENUMS ====================

class NarrativePattern(Enum):
    """Core narrative patterns based on data characteristics"""
    GROWTH_STORY = "growth"  # Upward trends, success metrics
    TURNAROUND = "turnaround"  # Recovery from decline
    COMPARISON = "comparison"  # Competitive or period analysis
    OPPORTUNITY = "opportunity"  # Market gaps, potential
    CHALLENGE_RESOLUTION = "challenge"  # Problem-solution arc
    TRANSFORMATION = "transformation"  # Before/after, change story
    MILESTONE = "milestone"  # Achievement, progress markers
    INSIGHT_DISCOVERY = "insight"  # Hidden patterns revealed
    PORTFOLIO = "portfolio"  # Multiple elements analysis
    FORECAST = "forecast"  # Future projections, scenarios


class AudiencePersona(Enum):
    """Target audience profiles with specific focus areas"""
    C_SUITE = "executive"  # Strategic, high-level, ROI-focused
    INVESTOR = "investor"  # Growth, returns, market position
    OPERATIONS = "operations"  # Efficiency, process, metrics
    CLIENT = "client"  # Value, benefits, success stories
    BOARD = "board"  # Governance, risk, long-term vision
    TECHNICAL = "technical"  # Deep-dive, methodology, details
    GENERAL = "general"  # Balanced, accessible, comprehensive


class EmotionalTone(Enum):
    """Emotional arc elements for narrative engagement"""
    INTRIGUE = "intrigue"  # Opening hook, curiosity
    TENSION = "tension"  # Challenge, problem, urgency
    INSIGHT = "insight"  # Discovery, revelation
    CONFIDENCE = "confidence"  # Solution, capability
    EXCITEMENT = "excitement"  # Opportunity, potential
    TRUST = "trust"  # Credibility, evidence
    URGENCY = "urgency"  # Call to action, timing


class VisualizationType(Enum):
    """Chart types mapped to narrative purposes"""
    LINE_TREND = "line"  # Time series, trends
    BAR_COMPARISON = "bar"  # Category comparison
    PIE_COMPOSITION = "pie"  # Part-to-whole
    SCATTER_CORRELATION = "scatter"  # Relationship analysis
    WATERFALL_BRIDGE = "waterfall"  # Change decomposition
    HEATMAP_INTENSITY = "heatmap"  # Multi-dimensional patterns
    FUNNEL_PROCESS = "funnel"  # Stage progression
    GAUGE_PERFORMANCE = "gauge"  # KPI vs target
    SANKEY_FLOW = "sankey"  # Flow and transformation
    COMBO_MULTIPLE = "combo"  # Multiple metrics overlay


# ==================== DATA ANALYSIS ====================

@dataclass
class DataPattern:
    """Detected patterns in data for narrative selection"""
    trend_direction: str  # 'up', 'down', 'stable', 'volatile'
    trend_strength: float  # 0-1 scale
    volatility: float  # 0-1 scale
    outliers: List[Dict[str, Any]]
    correlations: Dict[str, float]
    seasonality: Optional[Dict[str, Any]]
    growth_rate: Optional[float]
    comparison_deltas: Dict[str, float]
    
    def get_primary_pattern(self) -> NarrativePattern:
        """Determine the most suitable narrative pattern"""
        if self.trend_direction == 'up' and self.trend_strength > 0.7:
            return NarrativePattern.GROWTH_STORY
        elif self.trend_direction == 'down' then 'up':
            return NarrativePattern.TURNAROUND
        elif self.comparison_deltas:
            return NarrativePattern.COMPARISON
        elif self.outliers and len(self.outliers) > 0:
            return NarrativePattern.INSIGHT_DISCOVERY
        elif self.growth_rate and abs(self.growth_rate) > 0.2:
            return NarrativePattern.TRANSFORMATION
        else:
            return NarrativePattern.OPPORTUNITY


@dataclass
class DataInsight:
    """AI-generated insight from data analysis"""
    insight_type: str  # 'trend', 'anomaly', 'correlation', 'benchmark'
    headline: str
    description: str
    supporting_data: Dict[str, Any]
    confidence: float  # 0-1 scale
    impact_score: float  # Business impact 0-1
    visualization_hint: VisualizationType
    
    def to_slide_content(self, audience: AudiencePersona) -> Dict[str, Any]:
        """Adapt insight presentation for audience"""
        if audience == AudiencePersona.C_SUITE:
            return {
                'title': self.headline,
                'subtitle': f"Strategic Impact: {self.impact_score:.0%}",
                'bullets': [self.description],
                'emphasis': 'impact'
            }
        elif audience == AudiencePersona.TECHNICAL:
            return {
                'title': self.headline,
                'subtitle': f"Confidence: {self.confidence:.0%}",
                'bullets': [self.description, f"Methodology: {self.insight_type}"],
                'data_table': self.supporting_data,
                'emphasis': 'accuracy'
            }
        # Add more audience adaptations
        return {
            'title': self.headline,
            'bullets': [self.description],
            'chart_data': self.supporting_data
        }


# ==================== NARRATIVE TEMPLATES ====================

@dataclass
class NarrativeTemplate:
    """Template for constructing data-driven stories"""
    pattern: NarrativePattern
    name: str
    description: str
    
    # Narrative structure
    opening_hook: str  # Template for opening statement
    context_setup: str  # Background/situation
    tension_point: str  # Challenge or opportunity
    insight_reveal: str  # Key finding
    resolution: str  # Solution or outcome
    call_to_action: str  # Next steps
    
    # Slide sequence hints
    min_slides: int = 3
    max_slides: int = 10
    required_sections: List[str] = field(default_factory=list)
    optional_sections: List[str] = field(default_factory=list)
    
    # Visual preferences
    preferred_charts: List[VisualizationType] = field(default_factory=list)
    color_scheme: str = "default"  # 'default', 'urgent', 'positive', 'cautious'
    
    def generate_outline(self, data_insights: List[DataInsight]) -> List[Dict]:
        """Generate slide outline based on template and insights"""
        outline = []
        
        # Opening slide
        outline.append({
            'type': 'title',
            'content': self.opening_hook,
            'tone': EmotionalTone.INTRIGUE
        })
        
        # Context slides
        if self.context_setup:
            outline.append({
                'type': 'context',
                'content': self.context_setup,
                'tone': EmotionalTone.TRUST,
                'visuals': self.preferred_charts[:2]
            })
        
        # Insight slides
        for idx, insight in enumerate(data_insights[:self.max_slides-3]):
            outline.append({
                'type': 'insight',
                'content': insight.headline,
                'details': insight.description,
                'tone': EmotionalTone.INSIGHT if idx == 0 else EmotionalTone.CONFIDENCE,
                'visual': insight.visualization_hint
            })
        
        # Resolution/CTA slide
        outline.append({
            'type': 'conclusion',
            'content': self.call_to_action,
            'tone': EmotionalTone.URGENCY
        })
        
        return outline


# ==================== NARRATIVE LIBRARY ====================

NARRATIVE_TEMPLATES = {
    NarrativePattern.GROWTH_STORY: NarrativeTemplate(
        pattern=NarrativePattern.GROWTH_STORY,
        name="Growth Success Story",
        description="Celebrates and explains positive trends",
        opening_hook="We've achieved {metric_value}% growth, exceeding targets by {delta}%",
        context_setup="Starting from {baseline}, we set ambitious goals...",
        tension_point="Despite {challenge}, we maintained momentum...",
        insight_reveal="The key driver was {primary_factor}, contributing {impact}% of growth",
        resolution="This positions us {market_position} in the industry",
        call_to_action="To sustain this trajectory, we should {next_steps}",
        min_slides=5,
        max_slides=8,
        required_sections=['summary', 'trend', 'drivers', 'comparison'],
        preferred_charts=[VisualizationType.LINE_TREND, VisualizationType.WATERFALL_BRIDGE],
        color_scheme="positive"
    ),
    
    NarrativePattern.TURNAROUND: NarrativeTemplate(
        pattern=NarrativePattern.TURNAROUND,
        name="Turnaround Story",
        description="Shows recovery and lessons learned",
        opening_hook="We've reversed the trend: from {low_point} to {current}",
        context_setup="Q{period} presented unprecedented challenges...",
        tension_point="At the lowest point, {metric} had declined {percent}%",
        insight_reveal="Three strategic changes drove recovery: {factors}",
        resolution="We're now {percent}% above pre-crisis levels",
        call_to_action="Key learnings to embed: {lessons}",
        min_slides=6,
        max_slides=10,
        required_sections=['crisis', 'response', 'recovery', 'lessons'],
        preferred_charts=[VisualizationType.LINE_TREND, VisualizationType.BAR_COMPARISON],
        color_scheme="urgent"
    ),
    
    NarrativePattern.COMPARISON: NarrativeTemplate(
        pattern=NarrativePattern.COMPARISON,
        name="Competitive Analysis",
        description="Benchmarks performance against competitors or periods",
        opening_hook="We lead in {winning_metrics} but trail in {gap_areas}",
        context_setup="Analyzing {scope} across {dimensions}...",
        tension_point="Competition has intensified in {key_area}",
        insight_reveal="Our competitive advantage lies in {differentiator}",
        resolution="Strategic focus on {priority} will widen the gap",
        call_to_action="Three moves to strengthen position: {actions}",
        min_slides=5,
        max_slides=8,
        required_sections=['overview', 'strengths', 'gaps', 'strategy'],
        preferred_charts=[VisualizationType.BAR_COMPARISON, VisualizationType.SCATTER_CORRELATION],
        color_scheme="default"
    ),
    
    NarrativePattern.OPPORTUNITY: NarrativeTemplate(
        pattern=NarrativePattern.OPPORTUNITY,
        name="Opportunity Identification",
        description="Highlights untapped potential and market gaps",
        opening_hook="We've identified a ${value}M opportunity in {area}",
        context_setup="Market analysis reveals {finding}...",
        tension_point="Current penetration is only {percent}% of potential",
        insight_reveal="Data shows {evidence} indicating readiness",
        resolution="Capturing this requires {requirements}",
        call_to_action="Immediate actions: {first_steps}",
        min_slides=4,
        max_slides=7,
        required_sections=['market_size', 'gap_analysis', 'requirements', 'roadmap'],
        preferred_charts=[VisualizationType.FUNNEL_PROCESS, VisualizationType.PIE_COMPOSITION],
        color_scheme="positive"
    ),
    
    NarrativePattern.TRANSFORMATION: NarrativeTemplate(
        pattern=NarrativePattern.TRANSFORMATION,
        name="Transformation Journey",
        description="Documents significant change or evolution",
        opening_hook="In {timeframe}, we've transformed {what_changed}",
        context_setup="The journey began with {catalyst}...",
        tension_point="Midway, we faced {obstacle} requiring {pivot}",
        insight_reveal="The transformation delivered {key_outcome}",
        resolution="New capabilities include {capabilities}",
        call_to_action="Next phase focuses on {future_state}",
        min_slides=6,
        max_slides=10,
        required_sections=['before', 'journey', 'after', 'impact'],
        preferred_charts=[VisualizationType.SANKEY_FLOW, VisualizationType.WATERFALL_BRIDGE],
        color_scheme="default"
    )
}


# ==================== INTELLIGENT CONTENT MAPPING ====================

@dataclass
class ContentMapper:
    """AI-powered content analysis and mapping system"""
    
    def analyze_data_patterns(self, data: Dict[str, Any]) -> DataPattern:
        """Analyze raw data to identify patterns"""
        # Simplified pattern detection logic
        values = data.get('values', [])
        if not values:
            return DataPattern(
                trend_direction='stable',
                trend_strength=0,
                volatility=0,
                outliers=[],
                correlations={},
                seasonality=None,
                growth_rate=0,
                comparison_deltas={}
            )
        
        # Calculate trend
        if len(values) > 1:
            trend = (values[-1] - values[0]) / (values[0] + 0.001)
            trend_direction = 'up' if trend > 0.1 else 'down' if trend < -0.1 else 'stable'
            trend_strength = min(abs(trend), 1.0)
        else:
            trend_direction = 'stable'
            trend_strength = 0
        
        # Calculate volatility
        if len(values) > 2:
            changes = [abs(values[i] - values[i-1]) for i in range(1, len(values))]
            volatility = np.std(changes) / (np.mean(values) + 0.001)
        else:
            volatility = 0
        
        return DataPattern(
            trend_direction=trend_direction,
            trend_strength=trend_strength,
            volatility=min(volatility, 1.0),
            outliers=self._detect_outliers(values),
            correlations={},
            seasonality=None,
            growth_rate=trend if len(values) > 1 else 0,
            comparison_deltas={}
        )
    
    def _detect_outliers(self, values: List[float]) -> List[Dict]:
        """Detect statistical outliers in data"""
        if len(values) < 3:
            return []
        
        mean = np.mean(values)
        std = np.std(values)
        outliers = []
        
        for i, val in enumerate(values):
            z_score = abs((val - mean) / (std + 0.001))
            if z_score > 2:
                outliers.append({
                    'index': i,
                    'value': val,
                    'z_score': z_score,
                    'direction': 'above' if val > mean else 'below'
                })
        
        return outliers
    
    def generate_insights(self, 
                         data_pattern: DataPattern,
                         context: Dict[str, Any]) -> List[DataInsight]:
        """Generate insights from data patterns"""
        insights = []
        
        # Trend insight
        if data_pattern.trend_strength > 0.3:
            insights.append(DataInsight(
                insight_type='trend',
                headline=f"{'Strong' if data_pattern.trend_strength > 0.7 else 'Moderate'} "
                        f"{data_pattern.trend_direction} trend detected",
                description=f"Performance has {'improved' if data_pattern.trend_direction == 'up' else 'declined'} "
                           f"by {data_pattern.growth_rate:.1%} over the period",
                supporting_data={'trend': data_pattern.trend_direction, 
                               'strength': data_pattern.trend_strength},
                confidence=data_pattern.trend_strength,
                impact_score=data_pattern.trend_strength * 0.8,
                visualization_hint=VisualizationType.LINE_TREND
            ))
        
        # Outlier insights
        for outlier in data_pattern.outliers[:2]:  # Top 2 outliers
            insights.append(DataInsight(
                insight_type='anomaly',
                headline=f"Significant {'spike' if outlier['direction'] == 'above' else 'dip'} detected",
                description=f"Value of {outlier['value']:.2f} is {outlier['z_score']:.1f} "
                           f"standard deviations from mean",
                supporting_data=outlier,
                confidence=min(outlier['z_score'] / 4, 1.0),
                impact_score=min(outlier['z_score'] / 3, 1.0),
                visualization_hint=VisualizationType.SCATTER_CORRELATION
            ))
        
        # Volatility insight
        if data_pattern.volatility > 0.3:
            insights.append(DataInsight(
                insight_type='pattern',
                headline="High volatility indicates uncertainty",
                description=f"Volatility score of {data_pattern.volatility:.2f} suggests "
                           f"unstable conditions requiring attention",
                supporting_data={'volatility': data_pattern.volatility},
                confidence=0.7,
                impact_score=data_pattern.volatility,
                visualization_hint=VisualizationType.LINE_TREND
            ))
        
        return insights
    
    def select_narrative(self,
                        data_pattern: DataPattern,
                        insights: List[DataInsight],
                        audience: AudiencePersona) -> NarrativeTemplate:
        """Select optimal narrative template based on data and audience"""
        primary_pattern = data_pattern.get_primary_pattern()
        template = NARRATIVE_TEMPLATES.get(primary_pattern)
        
        # Adjust template for audience
        if audience == AudiencePersona.C_SUITE:
            template.min_slides = max(3, template.min_slides - 2)
            template.max_slides = min(7, template.max_slides)
        elif audience == AudiencePersona.TECHNICAL:
            template.min_slides = template.min_slides + 1
            template.optional_sections.append('methodology')
        
        return template
    
    def optimize_slide_sequence(self,
                               outline: List[Dict],
                               audience: AudiencePersona,
                               time_constraint: Optional[int] = None) -> List[Dict]:
        """Optimize slide order and density based on constraints"""
        # Time-based optimization (assumes 1-2 min per slide)
        if time_constraint:
            max_slides = time_constraint // 2
            if len(outline) > max_slides:
                # Prioritize key slides
                priority_types = ['title', 'insight', 'conclusion']
                outline = [s for s in outline if s['type'] in priority_types][:max_slides]
        
        # Audience-based reordering
        if audience in [AudiencePersona.C_SUITE, AudiencePersona.BOARD]:
            # Executive summary first
            exec_summary = next((s for s in outline if s['type'] == 'insight'), None)
            if exec_summary:
                outline.remove(exec_summary)
                outline.insert(1, exec_summary)
        
        return outline


# ==================== VISUAL STORYTELLING ====================

@dataclass
class VisualStoryboard:
    """Manages visual narrative elements"""
    
    COLOR_PSYCHOLOGY = {
        'positive': {'primary': '#2ECC71', 'secondary': '#27AE60', 'accent': '#1ABC9C'},
        'negative': {'primary': '#E74C3C', 'secondary': '#C0392B', 'accent': '#E67E22'},
        'neutral': {'primary': '#3498DB', 'secondary': '#2980B9', 'accent': '#34495E'},
        'urgent': {'primary': '#F39C12', 'secondary': '#E67E22', 'accent': '#D35400'},
        'trust': {'primary': '#2C3E50', 'secondary': '#34495E', 'accent': '#3498DB'}
    }
    
    def select_visualization(self,
                            data_type: str,
                            narrative_purpose: str,
                            data_points: int) -> VisualizationType:
        """Select optimal chart type based on data and narrative needs"""
        
        viz_matrix = {
            ('trend', 'show_change'): VisualizationType.LINE_TREND,
            ('comparison', 'show_difference'): VisualizationType.BAR_COMPARISON,
            ('composition', 'show_parts'): VisualizationType.PIE_COMPOSITION,
            ('correlation', 'show_relationship'): VisualizationType.SCATTER_CORRELATION,
            ('flow', 'show_process'): VisualizationType.FUNNEL_PROCESS,
            ('distribution', 'show_spread'): VisualizationType.HEATMAP_INTENSITY,
            ('performance', 'show_target'): VisualizationType.GAUGE_PERFORMANCE
        }
        
        # Fallback logic
        if data_points > 20:
            return VisualizationType.LINE_TREND
        elif data_points > 5:
            return VisualizationType.BAR_COMPARISON
        else:
            return VisualizationType.PIE_COMPOSITION
    
    def apply_color_narrative(self,
                             emotional_tone: EmotionalTone,
                             data_sentiment: str) -> Dict[str, str]:
        """Map emotional tone to color scheme"""
        
        tone_color_map = {
            EmotionalTone.INTRIGUE: 'neutral',
            EmotionalTone.TENSION: 'urgent',
            EmotionalTone.CONFIDENCE: 'positive',
            EmotionalTone.URGENCY: 'urgent',
            EmotionalTone.TRUST: 'trust',
            EmotionalTone.EXCITEMENT: 'positive'
        }
        
        base_scheme = tone_color_map.get(emotional_tone, 'neutral')
        
        # Override based on data sentiment
        if data_sentiment == 'very_positive':
            base_scheme = 'positive'
        elif data_sentiment == 'very_negative':
            base_scheme = 'negative'
        
        return self.COLOR_PSYCHOLOGY[base_scheme]
    
    def balance_text_visual(self,
                           content_length: int,
                           data_complexity: float,
                           audience: AudiencePersona) -> Dict[str, float]:
        """Determine optimal text-to-visual ratio"""
        
        # Base ratios
        if audience in [AudiencePersona.C_SUITE, AudiencePersona.BOARD]:
            base_text_ratio = 0.3  # 30% text, 70% visual
        elif audience == AudiencePersona.TECHNICAL:
            base_text_ratio = 0.5  # 50-50 split
        else:
            base_text_ratio = 0.4  # 40% text, 60% visual
        
        # Adjust for content
        if content_length > 100:
            base_text_ratio = min(0.6, base_text_ratio + 0.1)
        
        # Adjust for complexity
        if data_complexity > 0.7:
            base_text_ratio = min(0.6, base_text_ratio + 0.1)
        
        return {
            'text_ratio': base_text_ratio,
            'visual_ratio': 1 - base_text_ratio,
            'recommended_words': int(50 + (base_text_ratio * 150)),
            'chart_size': 'large' if base_text_ratio < 0.4 else 'medium'
        }


# ==================== AUDIENCE ADAPTATION ====================

@dataclass
class AudienceAdapter:
    """Adapts content and narrative for specific audiences"""
    
    AUDIENCE_PROFILES = {
        AudiencePersona.C_SUITE: {
            'focus': ['strategic_impact', 'roi', 'competitive_position'],
            'depth': 'high_level',
            'data_detail': 'summary',
            'language': 'executive',
            'pace': 'fast',
            'evidence': 'key_metrics'
        },
        AudiencePersona.INVESTOR: {
            'focus': ['growth', 'returns', 'market_opportunity'],
            'depth': 'balanced',
            'data_detail': 'financial',
            'language': 'financial',
            'pace': 'moderate',
            'evidence': 'comprehensive'
        },
        AudiencePersona.OPERATIONS: {
            'focus': ['efficiency', 'process', 'implementation'],
            'depth': 'detailed',
            'data_detail': 'operational',
            'language': 'technical',
            'pace': 'thorough',
            'evidence': 'granular'
        },
        AudiencePersona.CLIENT: {
            'focus': ['value', 'benefits', 'success'],
            'depth': 'accessible',
            'data_detail': 'relevant',
            'language': 'simple',
            'pace': 'comfortable',
            'evidence': 'case_studies'
        }
    }
    
    def adapt_message(self,
                     core_message: str,
                     audience: AudiencePersona,
                     data_context: Dict) -> str:
        """Adapt core message for specific audience"""
        
        profile = self.AUDIENCE_PROFILES[audience]
        
        # Language adaptation
        if profile['language'] == 'executive':
            # Focus on impact and strategy
            return f"Strategic implications: {core_message}"
        elif profile['language'] == 'financial':
            # Add financial context
            return f"{core_message} (${data_context.get('value', 'TBD')}M impact)"
        elif profile['language'] == 'simple':
            # Simplify technical terms
            return self._simplify_message(core_message)
        
        return core_message
    
    def _simplify_message(self, message: str) -> str:
        """Simplify technical language"""
        replacements = {
            'leverage': 'use',
            'optimize': 'improve',
            'implement': 'put in place',
            'utilize': 'use',
            'methodology': 'approach'
        }
        
        for term, simple in replacements.items():
            message = message.replace(term, simple)
        
        return message
    
    def select_evidence(self,
                       all_data: Dict,
                       audience: AudiencePersona,
                       limit: int = 3) -> List[Dict]:
        """Select most relevant evidence for audience"""
        
        profile = self.AUDIENCE_PROFILES[audience]
        evidence_type = profile['evidence']
        
        if evidence_type == 'key_metrics':
            # Top-line KPIs only
            return self._extract_kpis(all_data)[:limit]
        elif evidence_type == 'comprehensive':
            # Full data set with context
            return self._prepare_comprehensive(all_data)
        elif evidence_type == 'case_studies':
            # Real examples and stories
            return self._extract_examples(all_data)[:limit]
        
        return list(all_data.values())[:limit]
    
    def _extract_kpis(self, data: Dict) -> List[Dict]:
        """Extract key performance indicators"""
        kpi_keywords = ['revenue', 'growth', 'margin', 'roi', 'efficiency']
        kpis = []
        
        for key, value in data.items():
            if any(kw in key.lower() for kw in kpi_keywords):
                kpis.append({'metric': key, 'value': value, 'type': 'kpi'})
        
        return sorted(kpis, key=lambda x: x.get('value', 0), reverse=True)
    
    def _prepare_comprehensive(self, data: Dict) -> List[Dict]:
        """Prepare comprehensive data view"""
        return [
            {
                'category': 'Financial',
                'metrics': {k: v for k, v in data.items() if 'financial' in k.lower()}
            },
            {
                'category': 'Operational',
                'metrics': {k: v for k, v in data.items() if 'operational' in k.lower()}
            },
            {
                'category': 'Strategic',
                'metrics': {k: v for k, v in data.items() if 'strategic' in k.lower()}
            }
        ]
    
    def _extract_examples(self, data: Dict) -> List[Dict]:
        """Extract case studies and examples"""
        examples = []
        for key, value in data.items():
            if 'example' in key.lower() or 'case' in key.lower():
                examples.append({
                    'title': key,
                    'story': value,
                    'type': 'case_study'
                })
        return examples


# ==================== DYNAMIC SLIDE SEQUENCING ====================

@dataclass
class SlideSequencer:
    """Intelligent slide ordering and content distribution"""
    
    def calculate_content_density(self, content: Dict) -> float:
        """Calculate how dense/complex the content is"""
        factors = {
            'text_length': len(str(content.get('text', ''))),
            'data_points': len(content.get('data', [])),
            'concepts': len(content.get('concepts', [])),
            'visuals': len(content.get('visuals', []))
        }
        
        # Normalize each factor
        density = (
            min(factors['text_length'] / 500, 1.0) * 0.3 +
            min(factors['data_points'] / 20, 1.0) * 0.3 +
            min(factors['concepts'] / 5, 1.0) * 0.2 +
            min(factors['visuals'] / 3, 1.0) * 0.2
        )
        
        return density
    
    def determine_slide_count(self,
                            content_items: List[Dict],
                            time_limit: Optional[int],
                            audience: AudiencePersona) -> int:
        """Determine optimal number of slides"""
        
        base_count = len(content_items)
        
        # Time constraint (2 min per slide average)
        if time_limit:
            max_by_time = time_limit // 2
            base_count = min(base_count, max_by_time)
        
        # Audience preferences
        audience_modifiers = {
            AudiencePersona.C_SUITE: 0.7,  # Fewer slides
            AudiencePersona.BOARD: 0.8,
            AudiencePersona.TECHNICAL: 1.3,  # More detail
            AudiencePersona.OPERATIONS: 1.2
        }
        
        modifier = audience_modifiers.get(audience, 1.0)
        optimal_count = int(base_count * modifier)
        
        # Boundaries
        return max(3, min(optimal_count, 20))
    
    def optimize_flow(self,
                     slides: List[Dict],
                     narrative_arc: str) -> List[Dict]:
        """Optimize slide order for narrative flow"""
        
        flow_patterns = {
            'pyramid': lambda s: self._pyramid_order(s),
            'chronological': lambda s: self._chronological_order(s),
            'problem_solution': lambda s: self._problem_solution_order(s),
            'zoom_out': lambda s: self._detail_to_overview(s),
            'zoom_in': lambda s: self._overview_to_detail(s)
        }
        
        order_func = flow_patterns.get(narrative_arc, lambda s: s)
        return order_func(slides)
    
    def _pyramid_order(self, slides: List[Dict]) -> List[Dict]:
        """Start with conclusion, then supporting evidence"""
        conclusion = [s for s in slides if s.get('type') == 'conclusion']
        insights = [s for s in slides if s.get('type') == 'insight']
        context = [s for s in slides if s.get('type') == 'context']
        title = [s for s in slides if s.get('type') == 'title']
        
        return title + conclusion + insights + context
    
    def _problem_solution_order(self, slides: List[Dict]) -> List[Dict]:
        """Problem definition, then solution"""
        title = [s for s in slides if s.get('type') == 'title']
        problems = [s for s in slides if 'challenge' in str(s).lower()]
        solutions = [s for s in slides if 'solution' in str(s).lower()]
        others = [s for s in slides if s not in title + problems + solutions]
        
        return title + problems + solutions + others
    
    def _chronological_order(self, slides: List[Dict]) -> List[Dict]:
        """Time-based ordering"""
        return sorted(slides, key=lambda s: s.get('timestamp', 0))
    
    def _detail_to_overview(self, slides: List[Dict]) -> List[Dict]:
        """Start detailed, zoom out to big picture"""
        return sorted(slides, key=lambda s: -self.calculate_content_density(s))
    
    def _overview_to_detail(self, slides: List[Dict]) -> List[Dict]:
        """Start with overview, zoom into details"""
        return sorted(slides, key=lambda s: self.calculate_content_density(s))
    
    def split_dense_slides(self, slides: List[Dict], max_density: float = 0.8) -> List[Dict]:
        """Split overly dense slides into multiple slides"""
        result = []
        
        for slide in slides:
            density = self.calculate_content_density(slide)
            
            if density > max_density and slide.get('data'):
                # Split into multiple slides
                data_points = slide['data']
                mid_point = len(data_points) // 2
                
                # First half
                slide1 = slide.copy()
                slide1['data'] = data_points[:mid_point]
                slide1['title'] = f"{slide.get('title', '')} (Part 1)"
                result.append(slide1)
                
                # Second half
                slide2 = slide.copy()
                slide2['data'] = data_points[mid_point:]
                slide2['title'] = f"{slide.get('title', '')} (Part 2)"
                result.append(slide2)
            else:
                result.append(slide)
        
        return result


# ==================== MAIN ORCHESTRATOR ====================

@dataclass
class NarrativeOrchestrator:
    """Main orchestrator for AI-powered narrative generation"""
    
    content_mapper: ContentMapper = field(default_factory=ContentMapper)
    visual_storyboard: VisualStoryboard = field(default_factory=VisualStoryboard)
    audience_adapter: AudienceAdapter = field(default_factory=AudienceAdapter)
    slide_sequencer: SlideSequencer = field(default_factory=SlideSequencer)
    
    def generate_presentation(self,
                            raw_data: Dict[str, Any],
                            audience: AudiencePersona = AudiencePersona.GENERAL,
                            time_limit: Optional[int] = None,
                            preferred_narrative: Optional[NarrativePattern] = None) -> Dict:
        """
        Main entry point for generating a complete presentation narrative
        
        Args:
            raw_data: Raw data to analyze and present
            audience: Target audience persona
            time_limit: Time constraint in minutes
            preferred_narrative: Optional narrative pattern preference
        
        Returns:
            Complete presentation structure with narrative, slides, and visuals
        """
        
        # Step 1: Analyze data patterns
        data_pattern = self.content_mapper.analyze_data_patterns(raw_data)
        
        # Step 2: Generate insights
        insights = self.content_mapper.generate_insights(data_pattern, raw_data)
        
        # Step 3: Select narrative template
        if preferred_narrative and preferred_narrative in NARRATIVE_TEMPLATES:
            narrative = NARRATIVE_TEMPLATES[preferred_narrative]
        else:
            narrative = self.content_mapper.select_narrative(
                data_pattern, insights, audience
            )
        
        # Step 4: Generate slide outline
        outline = narrative.generate_outline(insights)
        
        # Step 5: Optimize sequence
        optimized_outline = self.content_mapper.optimize_slide_sequence(
            outline, audience, time_limit
        )
        
        # Step 6: Determine slide count and split if needed
        target_count = self.slide_sequencer.determine_slide_count(
            optimized_outline, time_limit, audience
        )
        
        if len(optimized_outline) > target_count:
            optimized_outline = optimized_outline[:target_count]
        else:
            optimized_outline = self.slide_sequencer.split_dense_slides(optimized_outline)
        
        # Step 7: Apply visual storytelling
        for slide in optimized_outline:
            # Select visualization
            if 'data' in slide:
                slide['visualization'] = self.visual_storyboard.select_visualization(
                    data_type='numeric',
                    narrative_purpose='show_change',
                    data_points=len(slide.get('data', []))
                )
            
            # Apply colors
            tone = slide.get('tone', EmotionalTone.TRUST)
            slide['colors'] = self.visual_storyboard.apply_color_narrative(
                tone, 'neutral'
            )
            
            # Balance text/visual
            slide['layout'] = self.visual_storyboard.balance_text_visual(
                len(str(slide.get('content', ''))),
                data_pattern.volatility,
                audience
            )
        
        # Step 8: Adapt content for audience
        for slide in optimized_outline:
            if 'content' in slide:
                slide['content'] = self.audience_adapter.adapt_message(
                    slide['content'], audience, raw_data
                )
            
            # Select appropriate evidence
            if 'data' in slide:
                slide['evidence'] = self.audience_adapter.select_evidence(
                    slide['data'], audience
                )
        
        # Step 9: Final flow optimization
        final_slides = self.slide_sequencer.optimize_flow(
            optimized_outline, 'pyramid' if audience == AudiencePersona.C_SUITE else 'chronological'
        )
        
        return {
            'narrative': {
                'pattern': narrative.pattern.value,
                'name': narrative.name,
                'description': narrative.description
            },
            'audience': audience.value,
            'slides': final_slides,
            'metadata': {
                'total_slides': len(final_slides),
                'estimated_duration': len(final_slides) * 2,  # minutes
                'data_insights': len(insights),
                'primary_message': narrative.opening_hook,
                'call_to_action': narrative.call_to_action
            }
        }


# ==================== INTEGRATION WITH EXISTING SYSTEM ====================

class SlideMapping:
    """Integration with existing SlideMapping system"""
    
    def __init__(self):
        self.orchestrator = NarrativeOrchestrator()
    
    def create_from_narrative(self,
                             raw_data: Dict,
                             audience: str = 'general',
                             **kwargs) -> List[Dict]:
        """
        Create slide mappings from narrative framework
        
        This method bridges the narrative framework with existing SlideMapping
        """
        
        # Convert audience string to enum
        audience_enum = AudiencePersona[audience.upper()] if audience.upper() in AudiencePersona.__members__ else AudiencePersona.GENERAL
        
        # Generate narrative-driven presentation
        presentation = self.orchestrator.generate_presentation(
            raw_data=raw_data,
            audience=audience_enum,
            time_limit=kwargs.get('time_limit'),
            preferred_narrative=kwargs.get('narrative_pattern')
        )
        
        # Convert to SlideMapping format
        slide_mappings = []
        for slide in presentation['slides']:
            mapping = {
                'slide_type': slide.get('type', 'content'),
                'title': slide.get('content', ''),
                'subtitle': slide.get('details', ''),
                'data': slide.get('evidence', slide.get('data', [])),
                'chart_type': slide.get('visualization', VisualizationType.BAR_COMPARISON).value if 'visualization' in slide else None,
                'layout': slide.get('layout', {}),
                'colors': slide.get('colors', {}),
                'notes': f"Tone: {slide.get('tone', 'neutral')}"
            }
            slide_mappings.append(mapping)
        
        return slide_mappings


# ==================== USAGE EXAMPLES ====================

def example_usage():
    """Example usage of the narrative framework"""
    
    # Initialize orchestrator
    orchestrator = NarrativeOrchestrator()
    
    # Sample data
    sales_data = {
        'values': [100, 120, 115, 140, 165, 180, 210, 195, 220, 250],
        'labels': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
        'revenue': 2500000,
        'growth_rate': 0.25,
        'market_share': 0.35
    }
    
    # Generate C-suite presentation
    exec_presentation = orchestrator.generate_presentation(
        raw_data=sales_data,
        audience=AudiencePersona.C_SUITE,
        time_limit=10,  # 10 minutes
        preferred_narrative=NarrativePattern.GROWTH_STORY
    )
    
    print(f"Executive Presentation: {exec_presentation['metadata']['total_slides']} slides")
    print(f"Primary Message: {exec_presentation['metadata']['primary_message']}")
    
    # Generate technical deep-dive
    tech_presentation = orchestrator.generate_presentation(
        raw_data=sales_data,
        audience=AudiencePersona.TECHNICAL,
        time_limit=30,  # 30 minutes
        preferred_narrative=NarrativePattern.INSIGHT_DISCOVERY
    )
    
    print(f"Technical Presentation: {tech_presentation['metadata']['total_slides']} slides")
    
    # Integration with existing system
    slide_mapper = SlideMapping()
    slides = slide_mapper.create_from_narrative(
        raw_data=sales_data,
        audience='investor',
        time_limit=15
    )
    
    for i, slide in enumerate(slides, 1):
        print(f"Slide {i}: {slide['title']}")
        if slide.get('chart_type'):
            print(f"  Visualization: {slide['chart_type']}")


if __name__ == "__main__":
    example_usage()