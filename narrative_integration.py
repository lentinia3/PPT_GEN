"""
Integration Module for AI Narrative Framework with Existing PPT Generator
=========================================================================
Bridges the narrative framework with existing SlideMapping and TemplateConfig systems
"""

from dataclasses import dataclass, field
from typing import List, Dict, Any, Optional, Union
import json
from datetime import datetime

# Import from narrative framework
from narrative_framework import (
    NarrativeOrchestrator,
    NarrativePattern,
    AudiencePersona,
    DataInsight,
    VisualizationType
)

from narrative_config import (
    NarrativeConfigManager,
    StoryPattern,
    AUDIENCE_PROFILES
)


# ==================== INTEGRATION WITH EXISTING SYSTEM ====================

@dataclass
class EnhancedSlideMapping:
    """Enhanced slide mapping with narrative intelligence"""
    
    # Original SlideMapping fields
    slide_id: str
    slide_type: str
    title: str
    content: Dict[str, Any]
    layout: str
    
    # Narrative enhancements
    narrative_role: str  # 'hook', 'context', 'tension', 'insight', 'resolution', 'action'
    emotional_tone: str  # From EmotionalTone enum
    visual_narrative: Dict[str, Any]  # Visual storytelling elements
    audience_adaptation: Dict[str, Any]  # Audience-specific adjustments
    transition_effect: str  # Transition to next slide
    speaker_notes: str  # AI-generated speaker notes
    
    # Data mapping
    data_source: Optional[str] = None
    data_transformation: Optional[str] = None
    chart_config: Optional[Dict[str, Any]] = None
    
    # Timing and pacing
    estimated_duration: float = 90.0  # seconds
    complexity_score: float = 0.5  # 0-1 scale
    
    def to_legacy_format(self) -> Dict[str, Any]:
        """Convert to legacy SlideMapping format for compatibility"""
        return {
            'slide_id': self.slide_id,
            'slide_type': self.slide_type,
            'title': self.title,
            'content': self.content,
            'layout': self.layout,
            'notes': self.speaker_notes
        }
    
    def apply_audience_filter(self, audience: AudiencePersona) -> 'EnhancedSlideMapping':
        """Adapt slide for specific audience"""
        adapted = self
        
        if audience == AudiencePersona.C_SUITE:
            # Simplify for executives
            adapted.content = self._simplify_content(self.content)
            adapted.estimated_duration = self.estimated_duration * 0.7
        elif audience == AudiencePersona.TECHNICAL:
            # Add technical details
            adapted.content = self._add_technical_details(self.content)
            adapted.estimated_duration = self.estimated_duration * 1.3
        
        return adapted
    
    def _simplify_content(self, content: Dict) -> Dict:
        """Simplify content for executive audience"""
        simplified = content.copy()
        if 'bullets' in simplified and len(simplified['bullets']) > 3:
            simplified['bullets'] = simplified['bullets'][:3]
        if 'data' in simplified:
            simplified['summary'] = f"Key metric: {simplified['data'][0]}"
        return simplified
    
    def _add_technical_details(self, content: Dict) -> Dict:
        """Add technical details for technical audience"""
        detailed = content.copy()
        if 'methodology' not in detailed:
            detailed['methodology'] = 'Advanced statistical analysis'
        if 'data' in detailed:
            detailed['raw_data'] = detailed['data']
        return detailed


@dataclass
class PresentationNarrative:
    """Complete presentation narrative structure"""
    
    # Metadata
    title: str
    created_at: datetime
    audience: AudiencePersona
    narrative_pattern: NarrativePattern
    
    # Narrative elements
    opening_hook: str
    key_message: str
    supporting_points: List[str]
    call_to_action: str
    
    # Slide sequence
    slides: List[EnhancedSlideMapping]
    
    # Presentation flow
    total_duration: float  # minutes
    slide_count: int
    complexity_level: str  # 'simple', 'moderate', 'complex'
    
    # Visual theme
    color_scheme: Dict[str, str]
    font_hierarchy: Dict[str, str]
    animation_style: str
    
    def get_executive_summary(self) -> str:
        """Generate executive summary of presentation"""
        return f"""
        {self.title}
        
        KEY MESSAGE: {self.key_message}
        
        MAIN POINTS:
        {chr(10).join([f'• {point}' for point in self.supporting_points[:3]])}
        
        CALL TO ACTION: {self.call_to_action}
        
        Duration: {self.total_duration:.0f} minutes | {self.slide_count} slides
        """
    
    def get_slide_outline(self) -> List[str]:
        """Get simple outline of slides"""
        outline = []
        for i, slide in enumerate(self.slides, 1):
            outline.append(f"{i}. {slide.title} ({slide.narrative_role})")
        return outline
    
    def export_to_json(self) -> str:
        """Export narrative to JSON format"""
        export_data = {
            'metadata': {
                'title': self.title,
                'created_at': self.created_at.isoformat(),
                'audience': self.audience.value,
                'pattern': self.narrative_pattern.value,
                'duration': self.total_duration,
                'slides': self.slide_count
            },
            'narrative': {
                'hook': self.opening_hook,
                'key_message': self.key_message,
                'supporting_points': self.supporting_points,
                'call_to_action': self.call_to_action
            },
            'slides': [slide.to_legacy_format() for slide in self.slides],
            'theme': {
                'colors': self.color_scheme,
                'fonts': self.font_hierarchy,
                'animations': self.animation_style
            }
        }
        return json.dumps(export_data, indent=2)


# ==================== AI PRESENTATION BUILDER ====================

class AIPresentationBuilder:
    """Main class for building AI-powered presentations"""
    
    def __init__(self):
        self.orchestrator = NarrativeOrchestrator()
        self.config_manager = NarrativeConfigManager()
        self.current_narrative = None
    
    def build_from_data(self,
                       data: Dict[str, Any],
                       title: str = "Data-Driven Presentation",
                       audience: str = "general",
                       narrative_style: Optional[str] = None,
                       time_limit: Optional[int] = None) -> PresentationNarrative:
        """
        Build complete presentation from raw data
        
        Args:
            data: Raw data to analyze
            title: Presentation title
            audience: Target audience (c_suite, investor, technical, client)
            narrative_style: Preferred narrative pattern
            time_limit: Time constraint in minutes
        
        Returns:
            Complete PresentationNarrative object
        """
        
        # Convert strings to enums
        audience_enum = self._parse_audience(audience)
        pattern_enum = self._parse_pattern(narrative_style) if narrative_style else None
        
        # Generate presentation using orchestrator
        presentation_data = self.orchestrator.generate_presentation(
            raw_data=data,
            audience=audience_enum,
            time_limit=time_limit,
            preferred_narrative=pattern_enum
        )
        
        # Convert to enhanced slide mappings
        enhanced_slides = self._create_enhanced_slides(presentation_data['slides'])
        
        # Create narrative object
        narrative = PresentationNarrative(
            title=title,
            created_at=datetime.now(),
            audience=audience_enum,
            narrative_pattern=pattern_enum or NarrativePattern.GROWTH_STORY,
            opening_hook=presentation_data['metadata']['primary_message'],
            key_message=self._extract_key_message(presentation_data),
            supporting_points=self._extract_supporting_points(presentation_data),
            call_to_action=presentation_data['metadata']['call_to_action'],
            slides=enhanced_slides,
            total_duration=presentation_data['metadata']['estimated_duration'],
            slide_count=len(enhanced_slides),
            complexity_level=self._assess_complexity(enhanced_slides),
            color_scheme=self._generate_color_scheme(audience_enum),
            font_hierarchy=self._generate_font_hierarchy(),
            animation_style=self._select_animation_style(audience_enum)
        )
        
        self.current_narrative = narrative
        return narrative
    
    def build_from_conversation(self,
                              conversation: str,
                              context: Optional[Dict] = None) -> PresentationNarrative:
        """
        Build presentation from natural language conversation
        
        Args:
            conversation: Natural language description of desired presentation
            context: Optional context data
        
        Returns:
            Complete PresentationNarrative object
        """
        
        # Parse conversation for intent
        intent = self._parse_conversation(conversation)
        
        # Extract data requirements
        data = self._extract_data_from_context(context or {}, intent)
        
        # Build presentation
        return self.build_from_data(
            data=data,
            title=intent.get('title', 'Presentation'),
            audience=intent.get('audience', 'general'),
            narrative_style=intent.get('style'),
            time_limit=intent.get('time_limit')
        )
    
    def _parse_audience(self, audience_str: str) -> AudiencePersona:
        """Parse audience string to enum"""
        mapping = {
            'c_suite': AudiencePersona.C_SUITE,
            'executive': AudiencePersona.C_SUITE,
            'investor': AudiencePersona.INVESTOR,
            'technical': AudiencePersona.TECHNICAL,
            'operations': AudiencePersona.OPERATIONS,
            'client': AudiencePersona.CLIENT,
            'board': AudiencePersona.BOARD,
            'general': AudiencePersona.GENERAL
        }
        return mapping.get(audience_str.lower(), AudiencePersona.GENERAL)
    
    def _parse_pattern(self, pattern_str: str) -> NarrativePattern:
        """Parse narrative pattern string to enum"""
        mapping = {
            'growth': NarrativePattern.GROWTH_STORY,
            'turnaround': NarrativePattern.TURNAROUND,
            'comparison': NarrativePattern.COMPARISON,
            'opportunity': NarrativePattern.OPPORTUNITY,
            'challenge': NarrativePattern.CHALLENGE_RESOLUTION,
            'transformation': NarrativePattern.TRANSFORMATION,
            'milestone': NarrativePattern.MILESTONE,
            'insight': NarrativePattern.INSIGHT_DISCOVERY,
            'portfolio': NarrativePattern.PORTFOLIO,
            'forecast': NarrativePattern.FORECAST
        }
        return mapping.get(pattern_str.lower(), NarrativePattern.GROWTH_STORY)
    
    def _create_enhanced_slides(self, slide_data: List[Dict]) -> List[EnhancedSlideMapping]:
        """Convert raw slide data to enhanced slide mappings"""
        enhanced = []
        
        for i, slide in enumerate(slide_data):
            enhanced_slide = EnhancedSlideMapping(
                slide_id=f"slide_{i+1}",
                slide_type=slide.get('type', 'content'),
                title=slide.get('content', f"Slide {i+1}"),
                content=slide,
                layout=self._determine_layout(slide),
                narrative_role=slide.get('type', 'content'),
                emotional_tone=str(slide.get('tone', 'neutral')),
                visual_narrative=slide.get('colors', {}),
                audience_adaptation={},
                transition_effect=self._select_transition(i, len(slide_data)),
                speaker_notes=self._generate_speaker_notes(slide),
                data_source=slide.get('data_source'),
                chart_config=self._create_chart_config(slide),
                estimated_duration=90.0,
                complexity_score=self._calculate_complexity(slide)
            )
            enhanced.append(enhanced_slide)
        
        return enhanced
    
    def _determine_layout(self, slide: Dict) -> str:
        """Determine optimal slide layout"""
        if slide.get('type') == 'title':
            return 'title_slide'
        elif slide.get('visualization'):
            return 'chart_and_text'
        elif slide.get('data'):
            return 'data_table'
        else:
            return 'text_only'
    
    def _select_transition(self, index: int, total: int) -> str:
        """Select appropriate slide transition"""
        if index == 0:
            return 'fade_in'
        elif index == total - 1:
            return 'fade_out'
        elif index < total / 3:
            return 'slide_right'
        elif index > 2 * total / 3:
            return 'slide_up'
        else:
            return 'fade'
    
    def _generate_speaker_notes(self, slide: Dict) -> str:
        """Generate speaker notes for slide"""
        notes = []
        
        if slide.get('type') == 'title':
            notes.append("Welcome and introduce the topic")
        elif slide.get('type') == 'insight':
            notes.append(f"Emphasize: {slide.get('content', '')}")
            notes.append(f"Support with: {slide.get('details', '')}")
        elif slide.get('type') == 'conclusion':
            notes.append("Summarize key points")
            notes.append("Strong call to action")
        else:
            notes.append(f"Explain: {slide.get('content', '')}")
        
        if slide.get('data'):
            notes.append("Reference the data shown")
        
        return " | ".join(notes)
    
    def _create_chart_config(self, slide: Dict) -> Optional[Dict]:
        """Create chart configuration from slide data"""
        if not slide.get('visualization'):
            return None
        
        return {
            'type': slide['visualization'].value if hasattr(slide['visualization'], 'value') else slide['visualization'],
            'data': slide.get('data', []),
            'options': {
                'colors': slide.get('colors', {}),
                'animation': True,
                'legend': True,
                'grid': True
            }
        }
    
    def _calculate_complexity(self, slide: Dict) -> float:
        """Calculate slide complexity score"""
        factors = {
            'text_length': len(str(slide.get('content', ''))),
            'data_points': len(slide.get('data', [])),
            'has_chart': 1 if slide.get('visualization') else 0,
            'bullets': len(slide.get('bullets', []))
        }
        
        complexity = (
            min(factors['text_length'] / 200, 1.0) * 0.3 +
            min(factors['data_points'] / 10, 1.0) * 0.3 +
            factors['has_chart'] * 0.2 +
            min(factors['bullets'] / 5, 1.0) * 0.2
        )
        
        return complexity
    
    def _extract_key_message(self, presentation_data: Dict) -> str:
        """Extract key message from presentation data"""
        if 'narrative' in presentation_data:
            return presentation_data['narrative'].get('key_message', '')
        return presentation_data['metadata'].get('primary_message', '')
    
    def _extract_supporting_points(self, presentation_data: Dict) -> List[str]:
        """Extract supporting points from slides"""
        points = []
        for slide in presentation_data.get('slides', []):
            if slide.get('type') == 'insight':
                points.append(slide.get('content', ''))
        return points[:5]  # Limit to 5 main points
    
    def _assess_complexity(self, slides: List[EnhancedSlideMapping]) -> str:
        """Assess overall presentation complexity"""
        avg_complexity = sum(s.complexity_score for s in slides) / len(slides)
        
        if avg_complexity < 0.3:
            return 'simple'
        elif avg_complexity < 0.7:
            return 'moderate'
        else:
            return 'complex'
    
    def _generate_color_scheme(self, audience: AudiencePersona) -> Dict[str, str]:
        """Generate color scheme based on audience"""
        schemes = {
            AudiencePersona.C_SUITE: {
                'primary': '#1E3A8A',
                'secondary': '#60A5FA',
                'accent': '#F59E0B',
                'background': '#F9FAFB',
                'text': '#111827'
            },
            AudiencePersona.TECHNICAL: {
                'primary': '#059669',
                'secondary': '#34D399',
                'accent': '#8B5CF6',
                'background': '#1F2937',
                'text': '#F3F4F6'
            },
            AudiencePersona.CLIENT: {
                'primary': '#DC2626',
                'secondary': '#F87171',
                'accent': '#0EA5E9',
                'background': '#FFFFFF',
                'text': '#1F2937'
            }
        }
        
        return schemes.get(audience, schemes[AudiencePersona.C_SUITE])
    
    def _generate_font_hierarchy(self) -> Dict[str, str]:
        """Generate font hierarchy for presentation"""
        return {
            'heading': 'Helvetica Neue, Arial, sans-serif',
            'subheading': 'Helvetica Neue Light, Arial, sans-serif',
            'body': 'Calibri, Arial, sans-serif',
            'data': 'Consolas, Monaco, monospace',
            'emphasis': 'Helvetica Neue Bold, Arial Black, sans-serif'
        }
    
    def _select_animation_style(self, audience: AudiencePersona) -> str:
        """Select animation style based on audience"""
        styles = {
            AudiencePersona.C_SUITE: 'subtle',
            AudiencePersona.INVESTOR: 'professional',
            AudiencePersona.TECHNICAL: 'minimal',
            AudiencePersona.CLIENT: 'engaging',
            AudiencePersona.BOARD: 'conservative',
            AudiencePersona.OPERATIONS: 'functional',
            AudiencePersona.GENERAL: 'balanced'
        }
        
        return styles.get(audience, 'balanced')
    
    def _parse_conversation(self, conversation: str) -> Dict[str, Any]:
        """Parse natural language conversation for intent"""
        intent = {}
        
        # Parse audience
        if 'executive' in conversation.lower() or 'ceo' in conversation.lower():
            intent['audience'] = 'c_suite'
        elif 'investor' in conversation.lower():
            intent['audience'] = 'investor'
        elif 'technical' in conversation.lower() or 'engineering' in conversation.lower():
            intent['audience'] = 'technical'
        elif 'client' in conversation.lower() or 'customer' in conversation.lower():
            intent['audience'] = 'client'
        
        # Parse style
        if 'growth' in conversation.lower():
            intent['style'] = 'growth'
        elif 'comparison' in conversation.lower() or 'versus' in conversation.lower():
            intent['style'] = 'comparison'
        elif 'opportunity' in conversation.lower():
            intent['style'] = 'opportunity'
        
        # Parse time limit
        import re
        time_match = re.search(r'(\d+)\s*minute', conversation.lower())
        if time_match:
            intent['time_limit'] = int(time_match.group(1))
        
        # Extract title
        if 'about' in conversation.lower():
            parts = conversation.lower().split('about')
            if len(parts) > 1:
                intent['title'] = parts[1].strip().split('.')[0].title()
        
        return intent
    
    def _extract_data_from_context(self, context: Dict, intent: Dict) -> Dict:
        """Extract relevant data from context based on intent"""
        data = {}
        
        # Extract based on intent style
        if intent.get('style') == 'growth':
            # Look for growth-related metrics
            for key, value in context.items():
                if 'growth' in key.lower() or 'increase' in key.lower():
                    data[key] = value
        elif intent.get('style') == 'comparison':
            # Look for comparison data
            for key, value in context.items():
                if isinstance(value, list) and len(value) > 1:
                    data[key] = value
        
        # If no specific data found, use all context
        if not data:
            data = context
        
        return data


# ==================== CONVERSATIONAL INTERFACE ====================

class ConversationalPresentationBuilder:
    """Natural language interface for presentation building"""
    
    def __init__(self):
        self.builder = AIPresentationBuilder()
        self.conversation_history = []
    
    def chat(self, user_input: str) -> str:
        """
        Process user input and generate response
        
        Args:
            user_input: Natural language input from user
        
        Returns:
            Response string with presentation details
        """
        
        self.conversation_history.append({'role': 'user', 'content': user_input})
        
        # Parse intent
        if 'create' in user_input.lower() or 'build' in user_input.lower():
            return self._handle_create_request(user_input)
        elif 'modify' in user_input.lower() or 'change' in user_input.lower():
            return self._handle_modify_request(user_input)
        elif 'show' in user_input.lower() or 'display' in user_input.lower():
            return self._handle_show_request(user_input)
        else:
            return self._handle_general_query(user_input)
    
    def _handle_create_request(self, user_input: str) -> str:
        """Handle presentation creation request"""
        
        # Extract context from conversation
        context = self._extract_context_from_history()
        
        # Build presentation
        narrative = self.builder.build_from_conversation(user_input, context)
        
        response = f"""
I've created a {narrative.complexity_level} presentation with {narrative.slide_count} slides.

**Title:** {narrative.title}
**Audience:** {narrative.audience.value}
**Duration:** {narrative.total_duration:.0f} minutes
**Narrative Style:** {narrative.narrative_pattern.value}

**Key Message:** {narrative.key_message}

**Slide Outline:**
{chr(10).join(narrative.get_slide_outline()[:5])}
{'...' if narrative.slide_count > 5 else ''}

**Call to Action:** {narrative.call_to_action}

Would you like me to:
1. Adjust the content for a different audience?
2. Change the narrative style?
3. Modify specific slides?
4. Export the presentation?
        """
        
        self.conversation_history.append({'role': 'assistant', 'content': response})
        return response
    
    def _handle_modify_request(self, user_input: str) -> str:
        """Handle modification request"""
        
        if not self.builder.current_narrative:
            return "No presentation currently loaded. Please create a presentation first."
        
        # Parse modification intent
        if 'audience' in user_input.lower():
            return self._modify_audience(user_input)
        elif 'slide' in user_input.lower():
            return self._modify_slide(user_input)
        elif 'style' in user_input.lower():
            return self._modify_style(user_input)
        else:
            return "I can help you modify the audience, specific slides, or narrative style. What would you like to change?"
    
    def _handle_show_request(self, user_input: str) -> str:
        """Handle show/display request"""
        
        if not self.builder.current_narrative:
            return "No presentation currently loaded. Please create a presentation first."
        
        narrative = self.builder.current_narrative
        
        if 'summary' in user_input.lower():
            return narrative.get_executive_summary()
        elif 'outline' in user_input.lower():
            return "Slide Outline:\n" + "\n".join(narrative.get_slide_outline())
        elif 'slide' in user_input.lower():
            # Extract slide number
            import re
            match = re.search(r'slide\s*(\d+)', user_input.lower())
            if match:
                slide_num = int(match.group(1)) - 1
                if 0 <= slide_num < len(narrative.slides):
                    slide = narrative.slides[slide_num]
                    return f"""
Slide {slide_num + 1}: {slide.title}
Type: {slide.slide_type}
Narrative Role: {slide.narrative_role}
Duration: {slide.estimated_duration:.0f} seconds
Speaker Notes: {slide.speaker_notes}
                    """
            return "Please specify a valid slide number."
        else:
            return narrative.get_executive_summary()
    
    def _handle_general_query(self, user_input: str) -> str:
        """Handle general queries"""
        
        return """
I can help you create and modify data-driven presentations. Here's what I can do:

**Create Presentations:**
- "Create a growth presentation for executives"
- "Build a 10-minute investor deck"
- "Generate a technical deep-dive presentation"

**Modify Presentations:**
- "Change the audience to investors"
- "Modify slide 3 to focus on ROI"
- "Switch to a storytelling style"

**View Presentations:**
- "Show me the summary"
- "Display the slide outline"
- "Show slide 5"

What would you like to do?
        """
    
    def _extract_context_from_history(self) -> Dict:
        """Extract context from conversation history"""
        context = {}
        
        for entry in self.conversation_history:
            if entry['role'] == 'user':
                # Look for data mentions
                import re
                numbers = re.findall(r'\d+(?:\.\d+)?', entry['content'])
                if numbers:
                    context['values'] = [float(n) for n in numbers]
        
        return context
    
    def _modify_audience(self, user_input: str) -> str:
        """Modify presentation audience"""
        # Implementation for audience modification
        return "Audience modification functionality to be implemented"
    
    def _modify_slide(self, user_input: str) -> str:
        """Modify specific slide"""
        # Implementation for slide modification
        return "Slide modification functionality to be implemented"
    
    def _modify_style(self, user_input: str) -> str:
        """Modify narrative style"""
        # Implementation for style modification
        return "Style modification functionality to be implemented"


# ==================== USAGE EXAMPLES ====================

def example_integration():
    """Example of using the integrated system"""
    
    # Example 1: Build from data
    print("=" * 60)
    print("Example 1: Building from Data")
    print("=" * 60)
    
    builder = AIPresentationBuilder()
    
    sales_data = {
        'values': [100, 120, 115, 140, 165, 180, 210, 195, 220, 250],
        'labels': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
        'revenue': 2500000,
        'growth_rate': 0.25,
        'market_share': 0.35,
        'competitor_share': 0.28
    }
    
    narrative = builder.build_from_data(
        data=sales_data,
        title="Q3 Sales Performance Review",
        audience="c_suite",
        narrative_style="growth",
        time_limit=10
    )
    
    print(narrative.get_executive_summary())
    print("\nSlide Outline:")
    for slide_title in narrative.get_slide_outline()[:5]:
        print(f"  {slide_title}")
    
    # Example 2: Conversational Interface
    print("\n" + "=" * 60)
    print("Example 2: Conversational Interface")
    print("=" * 60)
    
    chat = ConversationalPresentationBuilder()
    
    # Simulate conversation
    user_inputs = [
        "Create a 15-minute presentation about our growth story for investors",
        "Show me the summary",
        "Display the slide outline"
    ]
    
    for user_input in user_inputs:
        print(f"\nUser: {user_input}")
        response = chat.chat(user_input)
        print(f"Assistant: {response[:500]}...")  # Truncate for display
    
    # Example 3: Export to JSON
    print("\n" + "=" * 60)
    print("Example 3: Export to JSON")
    print("=" * 60)
    
    json_export = narrative.export_to_json()
    print("JSON Export (first 500 chars):")
    print(json_export[:500] + "...")


if __name__ == "__main__":
    example_integration()