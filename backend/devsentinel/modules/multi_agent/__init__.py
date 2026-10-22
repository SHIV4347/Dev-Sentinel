"""
Multi-Agent Platform & Fleet Extensibility module for DevSentinel.
"""

from devsentinel.modules.multi_agent.models import (
    AgentPlatform,
    AgentRuleFile,
    FleetProvisionRequest,
    FleetProvisionResult,
    PlatformMetadata,
)
from devsentinel.modules.multi_agent.service import MultiAgentService

__all__ = [
    "AgentPlatform",
    "AgentRuleFile",
    "FleetProvisionRequest",
    "FleetProvisionResult",
    "MultiAgentService",
    "PlatformMetadata",
]
