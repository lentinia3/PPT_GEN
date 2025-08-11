"""
Narrative Configuration System for AI-Powered Presentations
============================================================
Advanced configuration for narrative templates, AI behaviors, and presentation rules
"""

from dataclasses import dataclass, field
from typing import Dict, List, Any, Optional, Callable
from enum import Enum
import json


# ==================== NARRATIVE RULES ENGINE ====================

@dataclass
class NarrativeRule:
    """Rule for narrative construction decisions"""
    name: str
    condition: str  # Python expression to evaluate
    action: str  # Action to take if condition is true
    priority: int = 0  # Higher priority rules evaluated first
    metadata: Dict[str, Any] = field(default_factory=dict)
    
    def evaluate(self, context: Dict[str, Any]) -> bool:
        """Evaluate rule condition against context"""
        try:
            return eval(self.condition, {'context': context})
        except:
            return False
    
    def execute(self, context: Dict[str, Any]) -> Any:
        """Execute rule action"""
        return {
            'action': self.action,
            'metadata': self.metadata,
            'context': context
        }


@dataclass
class TransitionRule:
    """Rules for slide-to-slide transitions"""
    from_type: str
    to_type: str
    transition_text: str
    visual_cue: str  # 'fade', 'slide', 'zoom', 'morph'
    duration: float = 0.5  # seconds
    
    def generate_transition(self) -> Dict[str, Any]:
        """Generate transition configuration"""
        return {
            'text': self.transition_text,
            'effect': self.visual_cue,
            'duration': self.duration
        }


# ==================== DATA-DRIVEN STORY PATTERNS ====================

class StoryPattern:
    """Advanced story pattern configurations"""
    
    # Pattern 1: Growth Success Story
    GROWTH_STORY = {
        'name': 'Growth Success Story',
        'triggers': {
            'growth_rate': lambda x: x > 0.15,  # 15% growth
            'trend': lambda x: x == 'upward',
            'consistency': lambda x: x > 0.7  # Consistent growth
        },
        'narrative_beats': [
            {'type': 'hook', 'template': 'We achieved {metric}% growth, surpassing industry average by {delta}%'},
            {'type': 'context', 'template': 'Market conditions showed {market_state}, yet we...'},
            {'type': 'achievement', 'template': 'Key drivers: {driver1} (+{impact1}%), {driver2} (+{impact2}%)'},
            {'type': 'comparison', 'template': 'Outperformed {competitor} by {margin}% in {area}'},
            {'type': 'projection', 'template': 'Trajectory indicates {future_growth}% potential by {timeframe}'},
            {'type': 'action', 'template': 'Recommended investments: {priorities}'}
        ],
        'visual_sequence': ['line_chart', 'waterfall', 'comparison_bar', 'forecast_cone'],
        'color_narrative': 'progressive_green',  # Start light, end dark green
        'pacing': 'accelerating'  # Start slow, build momentum
    }
    
    # Pattern 2: Turnaround Story
    TURNAROUND_STORY = {
        'name': 'Turnaround Story',
        'triggers': {
            'recovery': lambda x: x.get('current') > x.get('low_point') * 1.2,
            'trend_reversal': lambda x: x == True,
            'momentum': lambda x: x > 0
        },
        'narrative_beats': [
            {'type': 'acknowledgment', 'template': 'Q{period} challenged us with {challenge}'},
            {'type': 'low_point', 'template': 'At the trough, {metric} reached {lowest}, down {percent}%'},
            {'type': 'catalyst', 'template': 'Three decisive actions initiated recovery: {actions}'},
            {'type': 'recovery', 'template': 'Results: {metric} recovered to {current}, up {recovery_percent}%'},
            {'type': 'validation', 'template': 'Leading indicators confirm sustainable recovery'},
            {'type': 'forward', 'template': 'Building on momentum with {next_initiatives}'}
        ],
        'visual_sequence': ['valley_chart', 'inflection_point', 'recovery_slope', 'projection'],
        'color_narrative': 'red_to_green',  # Transition from concern to optimism
        'pacing': 'dramatic_arc'  # Tension -> Resolution
    }
    
    # Pattern 3: Competitive Advantage
    COMPARISON_STORY = {
        'name': 'Competitive Analysis',
        'triggers': {
            'multiple_entities': lambda x: len(x) > 1,
            'performance_delta': lambda x: abs(x) > 0.1,
            'market_position': lambda x: x in ['leader', 'challenger']
        },
        'narrative_beats': [
            {'type': 'landscape', 'template': 'Market dynamics: {market_size}B, {growth_rate}% CAGR'},
            {'type': 'position', 'template': 'We rank #{rank} with {share}% market share'},
            {'type': 'strengths', 'template': 'Leading in: {winning_areas} (#{position})'},
            {'type': 'gaps', 'template': 'Improvement areas: {gap_areas} (#{position})'},
            {'type': 'differentiator', 'template': 'Unique advantage: {key_differentiator}'},
            {'type': 'strategy', 'template': 'Path to leadership: {strategic_moves}'}
        ],
        'visual_sequence': ['market_map', 'comparison_matrix', 'spider_chart', 'gap_analysis'],
        'color_narrative': 'competitive_spectrum',  # Different color per competitor
        'pacing': 'analytical'  # Steady, methodical
    }
    
    # Pattern 4: Opportunity Identification
    OPPORTUNITY_STORY = {
        'name': 'Opportunity Identification',
        'triggers': {
            'unmet_demand': lambda x: x > 0,
            'market_gap': lambda x: x > 0.2,  # 20% gap
            'feasibility': lambda x: x > 0.6  # 60% feasible
        },
        'narrative_beats': [
            {'type': 'discovery', 'template': 'Analysis reveals ${value}M untapped opportunity'},
            {'type': 'evidence', 'template': 'Data points: {indicator1}, {indicator2}, {indicator3}'},
            {'type': 'sizing', 'template': 'TAM: ${total}M, SAM: ${serviceable}M, SOM: ${obtainable}M'},
            {'type': 'readiness', 'template': 'Market signals indicate {readiness_level} readiness'},
            {'type': 'requirements', 'template': 'Success factors: {requirement_list}'},
            {'type': 'roadmap', 'template': 'Capture strategy: {phase1} → {phase2} → {phase3}'}
        ],
        'visual_sequence': ['opportunity_funnel', 'tam_sam_som', 'feasibility_matrix', 'roadmap'],
        'color_narrative': 'opportunity_gold',  # Gold/yellow highlighting opportunity
        'pacing': 'building_excitement'  # Build toward action
    }
    
    # Pattern 5: Crisis Management
    CRISIS_STORY = {
        'name': 'Crisis Management',
        'triggers': {
            'severity': lambda x: x in ['high', 'critical'],
            'urgency': lambda x: x > 0.8,
            'impact': lambda x: x > 0.5
        },
        'narrative_beats': [
            {'type': 'alert', 'template': 'Critical issue: {issue} affecting {impact_area}'},
            {'type': 'impact', 'template': 'Current impact: ${cost}M, {affected_units} units affected'},
            {'type': 'root_cause', 'template': 'Root cause analysis identifies: {causes}'},
            {'type': 'containment', 'template': 'Immediate actions taken: {containment_measures}'},
            {'type': 'resolution', 'template': 'Resolution plan: {solution_steps} (ETA: {timeline})'},
            {'type': 'prevention', 'template': 'Prevention measures: {safeguards}'}
        ],
        'visual_sequence': ['impact_heatmap', 'timeline_critical', 'solution_framework', 'risk_mitigation'],
        'color_narrative': 'urgency_red',  # Red for urgency, transitioning to resolution
        'pacing': 'urgent'  # Fast, action-oriented
    }
    
    # Pattern 6: Innovation Showcase
    INNOVATION_STORY = {
        'name': 'Innovation Showcase',
        'triggers': {
            'novelty': lambda x: x > 0.7,
            'impact_potential': lambda x: x > 0.6,
            'differentiation': lambda x: x == True
        },
        'narrative_beats': [
            {'type': 'breakthrough', 'template': 'Introducing: {innovation_name}'},
            {'type': 'problem', 'template': 'Solves: {problem_statement}'},
            {'type': 'solution', 'template': 'How it works: {mechanism}'},
            {'type': 'validation', 'template': 'Proven results: {proof_points}'},
            {'type': 'advantage', 'template': 'Competitive edge: {advantages}'},
            {'type': 'scale', 'template': 'Scaling potential: {scale_opportunity}'}
        ],
        'visual_sequence': ['concept_visual', 'before_after', 'proof_metrics', 'scale_projection'],
        'color_narrative': 'innovation_spectrum',  # Vibrant, forward-looking colors
        'pacing': 'revelatory'  # Build to reveal
    }
    
    # Pattern 7: Performance Dashboard
    DASHBOARD_STORY = {
        'name': 'Performance Dashboard',
        'triggers': {
            'metrics_count': lambda x: x > 5,
            'reporting_period': lambda x: x in ['monthly', 'quarterly'],
            'audience': lambda x: x == 'operational'
        },
        'narrative_beats': [
            {'type': 'summary', 'template': 'Period performance: {overall_status}'},
            {'type': 'highlights', 'template': 'Key achievements: {top_3_wins}'},
            {'type': 'metrics', 'template': 'KPIs: {metric_dashboard}'},
            {'type': 'trends', 'template': 'Trending: {improving} ↑, {declining} ↓'},
            {'type': 'attention', 'template': 'Requires attention: {watch_items}'},
            {'type': 'outlook', 'template': 'Next period focus: {priorities}'}
        ],
        'visual_sequence': ['kpi_grid', 'trend_sparklines', 'performance_gauges', 'action_matrix'],
        'color_narrative': 'traffic_light',  # Green/yellow/red for performance
        'pacing': 'systematic'  # Organized, comprehensive
    }


# ==================== INTELLIGENT CONTENT MAPPING ====================

@dataclass
class ContentMappingRule:
    """Rules for mapping data to content elements"""
    
    data_pattern: str  # regex or pattern name
    content_type: str  # 'chart', 'table', 'text', 'infographic'
    transformation: Callable  # Function to transform data
    conditions: Dict[str, Any]  # Conditions for applying rule
    priority: int = 0
    
    def matches(self, data: Any) -> bool:
        """Check if data matches this rule"""
        import re
        if isinstance(data, dict):
            for key in data.keys():
                if re.match(self.data_pattern, str(key)):
                    return True
        elif isinstance(data, str):
            return re.match(self.data_pattern, data) is not None
        return False
    
    def apply(self, data: Any) -> Any:
        """Apply transformation to data"""
        return self.transformation(data)


class ContentMappingEngine:
    """Engine for intelligent content mapping decisions"""
    
    MAPPING_RULES = [
        ContentMappingRule(
            data_pattern=r'.*growth.*|.*increase.*',
            content_type='chart',
            transformation=lambda x: {'type': 'line', 'data': x, 'trend': 'show'},
            conditions={'min_points': 3},
            priority=10
        ),
        ContentMappingRule(
            data_pattern=r'.*comparison.*|.*vs.*',
            content_type='chart',
            transformation=lambda x: {'type': 'bar', 'data': x, 'comparison': True},
            conditions={'entities': 2},
            priority=9
        ),
        ContentMappingRule(
            data_pattern=r'.*distribution.*|.*breakdown.*',
            content_type='chart',
            transformation=lambda x: {'type': 'pie', 'data': x, 'show_percentages': True},
            conditions={'categories': True},
            priority=8
        ),
        ContentMappingRule(
            data_pattern=r'.*correlation.*|.*relationship.*',
            content_type='chart',
            transformation=lambda x: {'type': 'scatter', 'data': x, 'regression': True},
            conditions={'variables': 2},
            priority=7
        ),
        ContentMappingRule(
            data_pattern=r'.*process.*|.*funnel.*',
            content_type='infographic',
            transformation=lambda x: {'type': 'funnel', 'data': x, 'show_conversion': True},
            conditions={'stages': True},
            priority=6
        )
    ]
    
    def map_content(self, data: Any) -> Dict[str, Any]:
        """Map data to optimal content representation"""
        # Sort rules by priority
        sorted_rules = sorted(self.MAPPING_RULES, key=lambda x: x.priority, reverse=True)
        
        for rule in sorted_rules:
            if rule.matches(data):
                return rule.apply(data)
        
        # Default mapping
        return {'type': 'table', 'data': data}


# ==================== AUDIENCE-ADAPTIVE CONFIGURATIONS ====================

@dataclass
class AudienceProfile:
    """Detailed audience profile for adaptation"""
    
    persona: str
    characteristics: Dict[str, Any]
    preferences: Dict[str, Any]
    avoid: List[str]
    emphasize: List[str]
    
    # Language adjustments
    vocabulary_level: str  # 'technical', 'business', 'simple'
    jargon_tolerance: float  # 0-1 scale
    detail_preference: str  # 'summary', 'balanced', 'detailed'
    
    # Visual preferences
    chart_complexity: str  # 'simple', 'moderate', 'complex'
    color_preference: str  # 'conservative', 'moderate', 'vibrant'
    animation_tolerance: str  # 'none', 'subtle', 'dynamic'
    
    # Pacing preferences
    slides_per_concept: float  # Average slides per major concept
    evidence_depth: str  # 'high-level', 'moderate', 'comprehensive'
    story_style: str  # 'direct', 'narrative', 'analytical'


AUDIENCE_PROFILES = {
    'C_SUITE': AudienceProfile(
        persona='C-Suite Executive',
        characteristics={
            'time_constrained': True,
            'decision_focused': True,
            'strategic_thinking': True,
            'cross_functional': True
        },
        preferences={
            'format': 'executive_summary',
            'focus': 'impact_and_roi',
            'evidence': 'key_metrics_only'
        },
        avoid=['technical_details', 'methodology', 'process_steps'],
        emphasize=['business_impact', 'strategic_implications', 'competitive_advantage'],
        vocabulary_level='business',
        jargon_tolerance=0.3,
        detail_preference='summary',
        chart_complexity='simple',
        color_preference='conservative',
        animation_tolerance='subtle',
        slides_per_concept=1.5,
        evidence_depth='high-level',
        story_style='direct'
    ),
    
    'INVESTOR': AudienceProfile(
        persona='Investor',
        characteristics={
            'roi_focused': True,
            'risk_aware': True,
            'growth_oriented': True,
            'comparative_analysis': True
        },
        preferences={
            'format': 'investment_thesis',
            'focus': 'returns_and_growth',
            'evidence': 'financial_metrics'
        },
        avoid=['operational_details', 'technical_architecture'],
        emphasize=['growth_trajectory', 'market_opportunity', 'competitive_moat', 'unit_economics'],
        vocabulary_level='business',
        jargon_tolerance=0.5,
        detail_preference='balanced',
        chart_complexity='moderate',
        color_preference='moderate',
        animation_tolerance='subtle',
        slides_per_concept=2.0,
        evidence_depth='moderate',
        story_style='narrative'
    ),
    
    'TECHNICAL': AudienceProfile(
        persona='Technical Team',
        characteristics={
            'detail_oriented': True,
            'accuracy_focused': True,
            'methodology_interested': True,
            'implementation_focused': True
        },
        preferences={
            'format': 'technical_specification',
            'focus': 'how_it_works',
            'evidence': 'comprehensive_data'
        },
        avoid=['marketing_speak', 'unsubstantiated_claims'],
        emphasize=['methodology', 'data_accuracy', 'technical_details', 'implementation_path'],
        vocabulary_level='technical',
        jargon_tolerance=0.9,
        detail_preference='detailed',
        chart_complexity='complex',
        color_preference='moderate',
        animation_tolerance='none',
        slides_per_concept=3.0,
        evidence_depth='comprehensive',
        story_style='analytical'
    ),
    
    'CLIENT': AudienceProfile(
        persona='Client',
        characteristics={
            'value_focused': True,
            'benefit_oriented': True,
            'trust_seeking': True,
            'outcome_focused': True
        },
        preferences={
            'format': 'value_proposition',
            'focus': 'benefits_and_results',
            'evidence': 'case_studies'
        },
        avoid=['internal_metrics', 'technical_complexity', 'jargon'],
        emphasize=['value_delivery', 'success_stories', 'support', 'partnership'],
        vocabulary_level='simple',
        jargon_tolerance=0.1,
        detail_preference='balanced',
        chart_complexity='simple',
        color_preference='vibrant',
        animation_tolerance='dynamic',
        slides_per_concept=2.0,
        evidence_depth='moderate',
        story_style='narrative'
    )
}


# ==================== DYNAMIC SLIDE SEQUENCING RULES ====================

@dataclass
class SequencingStrategy:
    """Strategy for organizing slide sequences"""
    
    name: str
    description: str
    
    # Sequencing rules
    opening_slides: List[str]  # Required opening slide types
    core_sequence: List[str]  # Main content organization
    closing_slides: List[str]  # Required closing slide types
    
    # Transition rules
    transitions: List[TransitionRule]
    
    # Pacing rules
    pacing_curve: str  # 'linear', 'accelerating', 'climactic', 'steady'
    density_distribution: str  # 'front_loaded', 'even', 'back_loaded'
    
    # Constraints
    min_slides: int
    max_slides: int
    time_per_slide: float  # Average seconds
    
    def apply_sequence(self, slides: List[Dict]) -> List[Dict]:
        """Apply sequencing strategy to slides"""
        organized = []
        
        # Add opening slides
        for slide_type in self.opening_slides:
            matching = [s for s in slides if s.get('type') == slide_type]
            if matching:
                organized.append(matching[0])
                slides.remove(matching[0])
        
        # Organize core content
        for slide_type in self.core_sequence:
            matching = [s for s in slides if s.get('type') == slide_type]
            organized.extend(matching)
            for m in matching:
                slides.remove(m)
        
        # Add remaining slides
        organized.extend(slides)
        
        # Add closing slides
        for slide_type in self.closing_slides:
            if slide_type not in [s.get('type') for s in organized]:
                organized.append({'type': slide_type, 'content': f'[{slide_type}]'})
        
        return organized


SEQUENCING_STRATEGIES = {
    'PYRAMID': SequencingStrategy(
        name='Pyramid Principle',
        description='Start with conclusion, then supporting evidence',
        opening_slides=['title', 'executive_summary', 'key_message'],
        core_sequence=['evidence', 'analysis', 'details'],
        closing_slides=['implications', 'next_steps'],
        transitions=[
            TransitionRule('key_message', 'evidence', 'Here\'s why...', 'fade', 0.5),
            TransitionRule('evidence', 'analysis', 'Diving deeper...', 'slide', 0.5)
        ],
        pacing_curve='accelerating',
        density_distribution='front_loaded',
        min_slides=5,
        max_slides=15,
        time_per_slide=90
    ),
    
    'STORYTELLING': SequencingStrategy(
        name='Narrative Arc',
        description='Classical story structure with setup, conflict, resolution',
        opening_slides=['title', 'hook', 'context'],
        core_sequence=['challenge', 'journey', 'discovery', 'transformation'],
        closing_slides=['resolution', 'moral', 'call_to_action'],
        transitions=[
            TransitionRule('context', 'challenge', 'But then...', 'zoom', 0.7),
            TransitionRule('discovery', 'transformation', 'This changed everything...', 'morph', 1.0)
        ],
        pacing_curve='climactic',
        density_distribution='even',
        min_slides=7,
        max_slides=20,
        time_per_slide=120
    ),
    
    'ANALYTICAL': SequencingStrategy(
        name='Analytical Framework',
        description='Methodical analysis from hypothesis to conclusion',
        opening_slides=['title', 'hypothesis', 'methodology'],
        core_sequence=['data_collection', 'analysis', 'findings', 'validation'],
        closing_slides=['conclusion', 'limitations', 'recommendations'],
        transitions=[
            TransitionRule('methodology', 'data_collection', 'Following this approach...', 'slide', 0.3),
            TransitionRule('findings', 'validation', 'To verify...', 'fade', 0.3)
        ],
        pacing_curve='steady',
        density_distribution='even',
        min_slides=8,
        max_slides=25,
        time_per_slide=150
    )
}


# ==================== EMOTIONAL ARC MAPPING ====================

@dataclass
class EmotionalBeat:
    """Single emotional beat in the presentation"""
    
    slide_number: int
    emotion: str  # 'curiosity', 'concern', 'excitement', 'confidence', etc.
    intensity: float  # 0-1 scale
    trigger: str  # What triggers this emotion
    visual_support: str  # How visuals support the emotion
    verbal_cue: str  # Key phrase or word


@dataclass
class EmotionalArc:
    """Complete emotional journey through presentation"""
    
    name: str
    description: str
    beats: List[EmotionalBeat]
    
    # Arc characteristics
    opening_emotion: str
    peak_emotion: str
    closing_emotion: str
    
    # Intensity curve
    intensity_pattern: str  # 'building', 'waves', 'crescendo', 'steady'
    
    def get_beat_for_slide(self, slide_number: int) -> Optional[EmotionalBeat]:
        """Get emotional beat for specific slide"""
        for beat in self.beats:
            if beat.slide_number == slide_number:
                return beat
        return None
    
    def interpolate_emotion(self, slide_number: int) -> Dict[str, Any]:
        """Interpolate emotion between defined beats"""
        # Find surrounding beats
        before = [b for b in self.beats if b.slide_number <= slide_number]
        after = [b for b in self.beats if b.slide_number > slide_number]
        
        if not before:
            return {'emotion': self.opening_emotion, 'intensity': 0.3}
        if not after:
            return {'emotion': self.closing_emotion, 'intensity': 0.5}
        
        # Interpolate between nearest beats
        prev_beat = max(before, key=lambda x: x.slide_number)
        next_beat = min(after, key=lambda x: x.slide_number)
        
        # Calculate position between beats
        position = (slide_number - prev_beat.slide_number) / (next_beat.slide_number - prev_beat.slide_number)
        
        # Interpolate intensity
        intensity = prev_beat.intensity + (next_beat.intensity - prev_beat.intensity) * position
        
        # Use closer beat's emotion
        emotion = prev_beat.emotion if position < 0.5 else next_beat.emotion
        
        return {'emotion': emotion, 'intensity': intensity}


EMOTIONAL_ARCS = {
    'HERO_JOURNEY': EmotionalArc(
        name='Hero\'s Journey',
        description='Classic journey from challenge through transformation to triumph',
        beats=[
            EmotionalBeat(1, 'curiosity', 0.4, 'Opening question', 'Intriguing visual', 'What if...'),
            EmotionalBeat(3, 'concern', 0.6, 'Problem reveal', 'Data showing issue', 'The challenge is...'),
            EmotionalBeat(5, 'hope', 0.5, 'Solution glimpse', 'Positive trend', 'But we discovered...'),
            EmotionalBeat(7, 'excitement', 0.8, 'Breakthrough', 'Success metrics', 'The breakthrough came...'),
            EmotionalBeat(9, 'confidence', 0.9, 'Results', 'Achievement visuals', 'We achieved...'),
            EmotionalBeat(10, 'inspiration', 0.7, 'Future vision', 'Opportunity visual', 'Now we can...')
        ],
        opening_emotion='curiosity',
        peak_emotion='excitement',
        closing_emotion='inspiration',
        intensity_pattern='crescendo'
    ),
    
    'TENSION_RESOLUTION': EmotionalArc(
        name='Tension & Resolution',
        description='Build tension with problems, release with solutions',
        beats=[
            EmotionalBeat(1, 'intrigue', 0.3, 'Hook', 'Mystery visual', 'Something unexpected...'),
            EmotionalBeat(2, 'concern', 0.5, 'Issue emergence', 'Warning signs', 'We noticed...'),
            EmotionalBeat(4, 'urgency', 0.8, 'Crisis point', 'Red alerts', 'Critical moment...'),
            EmotionalBeat(6, 'relief', 0.6, 'Solution found', 'Green indicators', 'The solution...'),
            EmotionalBeat(8, 'confidence', 0.7, 'Implementation', 'Progress charts', 'We implemented...'),
            EmotionalBeat(9, 'satisfaction', 0.6, 'Success', 'Achievement badges', 'The results...')
        ],
        opening_emotion='intrigue',
        peak_emotion='urgency',
        closing_emotion='satisfaction',
        intensity_pattern='waves'
    )
}


# ==================== VISUAL STORYTELLING CONFIGURATION ====================

@dataclass
class VisualNarrative:
    """Configuration for visual storytelling elements"""
    
    # Chart selection matrix
    CHART_SELECTION_MATRIX = {
        ('trend', 'time'): 'line_chart',
        ('comparison', 'categories'): 'bar_chart',
        ('composition', 'parts'): 'pie_chart',
        ('relationship', 'correlation'): 'scatter_plot',
        ('distribution', 'range'): 'histogram',
        ('flow', 'process'): 'sankey_diagram',
        ('hierarchy', 'structure'): 'tree_map',
        ('geographic', 'location'): 'map_chart',
        ('performance', 'target'): 'gauge_chart',
        ('multiple', 'complex'): 'combo_chart'
    }
    
    # Color psychology mappings
    COLOR_MEANINGS = {
        'trust': '#1E3A8A',  # Deep blue
        'growth': '#10B981',  # Green
        'warning': '#F59E0B',  # Amber
        'danger': '#EF4444',  # Red
        'innovation': '#8B5CF6',  # Purple
        'stability': '#6B7280',  # Gray
        'energy': '#F97316',  # Orange
        'premium': '#D4AF37',  # Gold
        'clarity': '#06B6D4',  # Cyan
        'nature': '#059669'  # Emerald
    }
    
    # Visual hierarchy rules
    HIERARCHY_RULES = {
        'primary_element': {'size': 1.0, 'position': 'center', 'emphasis': 'high'},
        'secondary_element': {'size': 0.7, 'position': 'supporting', 'emphasis': 'medium'},
        'tertiary_element': {'size': 0.5, 'position': 'peripheral', 'emphasis': 'low'},
        'background_element': {'size': 0.3, 'position': 'background', 'emphasis': 'minimal'}
    }
    
    @staticmethod
    def select_chart(data_type: str, purpose: str) -> str:
        """Select optimal chart type"""
        return VisualNarrative.CHART_SELECTION_MATRIX.get((data_type, purpose), 'table')
    
    @staticmethod
    def get_color_for_emotion(emotion: str) -> str:
        """Get color that matches emotional tone"""
        emotion_color_map = {
            'confidence': 'trust',
            'growth': 'growth',
            'concern': 'warning',
            'urgency': 'danger',
            'innovation': 'innovation',
            'stability': 'stability',
            'excitement': 'energy',
            'premium': 'premium',
            'clarity': 'clarity',
            'natural': 'nature'
        }
        
        color_key = emotion_color_map.get(emotion, 'trust')
        return VisualNarrative.COLOR_MEANINGS[color_key]


# ==================== CONFIGURATION MANAGER ====================

class NarrativeConfigManager:
    """Central configuration management for narrative framework"""
    
    def __init__(self):
        self.story_patterns = StoryPattern.__dict__
        self.audience_profiles = AUDIENCE_PROFILES
        self.sequencing_strategies = SEQUENCING_STRATEGIES
        self.emotional_arcs = EMOTIONAL_ARCS
        self.visual_narrative = VisualNarrative()
        self.content_mapping_engine = ContentMappingEngine()
        
        # Active configuration
        self.active_pattern = None
        self.active_audience = None
        self.active_sequence = None
        self.active_arc = None
    
    def configure_presentation(self,
                              pattern: str = 'GROWTH_STORY',
                              audience: str = 'C_SUITE',
                              sequence: str = 'PYRAMID',
                              emotional_arc: str = 'HERO_JOURNEY') -> Dict[str, Any]:
        """Configure presentation with selected options"""
        
        self.active_pattern = self.story_patterns.get(pattern)
        self.active_audience = self.audience_profiles.get(audience)
        self.active_sequence = self.sequencing_strategies.get(sequence)
        self.active_arc = self.emotional_arcs.get(emotional_arc)
        
        return {
            'pattern': self.active_pattern,
            'audience': self.active_audience,
            'sequence': self.active_sequence,
            'emotional_arc': self.active_arc,
            'visual_config': self.visual_narrative
        }
    
    def get_optimal_config(self, data_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Automatically determine optimal configuration based on data"""
        
        # Analyze data characteristics
        has_growth = data_analysis.get('trend') == 'positive'
        has_comparison = len(data_analysis.get('entities', [])) > 1
        has_crisis = data_analysis.get('severity') == 'high'
        
        # Select pattern
        if has_crisis:
            pattern = 'CRISIS_STORY'
        elif has_growth:
            pattern = 'GROWTH_STORY'
        elif has_comparison:
            pattern = 'COMPARISON_STORY'
        else:
            pattern = 'OPPORTUNITY_STORY'
        
        # Select sequence based on pattern
        sequence_map = {
            'CRISIS_STORY': 'PYRAMID',  # Get to the point quickly
            'GROWTH_STORY': 'STORYTELLING',  # Build narrative
            'COMPARISON_STORY': 'ANALYTICAL',  # Methodical analysis
            'OPPORTUNITY_STORY': 'STORYTELLING'  # Build excitement
        }
        sequence = sequence_map.get(pattern, 'PYRAMID')
        
        # Select emotional arc
        arc_map = {
            'CRISIS_STORY': 'TENSION_RESOLUTION',
            'GROWTH_STORY': 'HERO_JOURNEY',
            'COMPARISON_STORY': 'TENSION_RESOLUTION',
            'OPPORTUNITY_STORY': 'HERO_JOURNEY'
        }
        arc = arc_map.get(pattern, 'HERO_JOURNEY')
        
        return self.configure_presentation(pattern, 'C_SUITE', sequence, arc)
    
    def export_config(self, filepath: str):
        """Export current configuration to JSON"""
        config = {
            'pattern': self.active_pattern['name'] if self.active_pattern else None,
            'audience': self.active_audience.persona if self.active_audience else None,
            'sequence': self.active_sequence.name if self.active_sequence else None,
            'arc': self.active_arc.name if self.active_arc else None
        }
        
        with open(filepath, 'w') as f:
            json.dump(config, f, indent=2)
    
    def import_config(self, filepath: str):
        """Import configuration from JSON"""
        with open(filepath, 'r') as f:
            config = json.load(f)
        
        return self.configure_presentation(
            config.get('pattern', 'GROWTH_STORY'),
            config.get('audience', 'C_SUITE'),
            config.get('sequence', 'PYRAMID'),
            config.get('arc', 'HERO_JOURNEY')
        )


# ==================== USAGE EXAMPLES ====================

def example_configuration():
    """Example of using the configuration system"""
    
    # Initialize configuration manager
    config_manager = NarrativeConfigManager()
    
    # Configure for executive presentation
    exec_config = config_manager.configure_presentation(
        pattern='GROWTH_STORY',
        audience='C_SUITE',
        sequence='PYRAMID',
        emotional_arc='HERO_JOURNEY'
    )
    
    print("Executive Configuration:")
    print(f"  Pattern: {exec_config['pattern']['name']}")
    print(f"  Audience: {exec_config['audience'].persona}")
    print(f"  Sequence: {exec_config['sequence'].name}")
    print(f"  Emotional Arc: {exec_config['emotional_arc'].name}")
    
    # Auto-detect optimal configuration
    data_analysis = {
        'trend': 'positive',
        'growth_rate': 0.25,
        'entities': ['Q1', 'Q2', 'Q3', 'Q4'],
        'severity': 'low'
    }
    
    auto_config = config_manager.get_optimal_config(data_analysis)
    print("\nAuto-detected Configuration:")
    print(f"  Pattern: {auto_config['pattern']['name']}")
    
    # Test content mapping
    content_engine = ContentMappingEngine()
    test_data = {'revenue_growth': [100, 120, 145, 170]}
    mapped_content = content_engine.map_content(test_data)
    print(f"\nContent Mapping: {mapped_content['type']}")
    
    # Test visual narrative
    visual = VisualNarrative()
    chart_type = visual.select_chart('trend', 'time')
    emotion_color = visual.get_color_for_emotion('confidence')
    print(f"\nVisual Selection: {chart_type}")
    print(f"Emotion Color: {emotion_color}")


if __name__ == "__main__":
    example_configuration()