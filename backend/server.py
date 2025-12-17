from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict, Any, Optional
import uuid
from datetime import datetime, timezone
import random
import asyncio

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class RFPSource(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    url: str
    status: str = "active"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RFPSourceCreate(BaseModel):
    name: str
    url: str

class RFP(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    deadline: str
    quantity: str
    requirements: List[str]
    source_id: str
    source_name: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WorkflowExecution(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    rfp_id: str
    status: str
    current_step: str
    logs: List[Dict[str, Any]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

class AgentOutput(BaseModel):
    execution_id: str
    agent_name: str
    output_data: Dict[str, Any]
    processing_time: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ExecuteWorkflowRequest(BaseModel):
    rfp_id: str

# Mock RFP Data
MOCK_RFPS = [
    {
        "id": "rfp-001",
        "title": "Enterprise CRM System Migration",
        "description": "Seeking a comprehensive CRM solution for a 5000+ employee organization with advanced analytics, multi-channel integration, and custom reporting capabilities.",
        "deadline": "2025-03-15",
        "quantity": "1 Enterprise License",
        "requirements": [
            "Support for 5000+ concurrent users",
            "Integration with existing ERP system",
            "Advanced analytics and reporting",
            "Mobile application support",
            "24/7 technical support"
        ],
        "source_id": "source-001",
        "source_name": "Government Procurement Portal"
    },
    {
        "id": "rfp-002",
        "title": "Cloud Security Infrastructure Audit",
        "description": "Comprehensive security audit for multi-cloud infrastructure including AWS, Azure, and GCP deployments. Must include penetration testing and compliance certification.",
        "deadline": "2025-02-28",
        "quantity": "1 Audit Service",
        "requirements": [
            "ISO 27001 certified auditors",
            "Multi-cloud platform experience",
            "Penetration testing capabilities",
            "Compliance reporting (GDPR, SOC2)",
            "Remediation recommendations"
        ],
        "source_id": "source-002",
        "source_name": "Enterprise IT Portal"
    },
    {
        "id": "rfp-003",
        "title": "AI-Powered Customer Service Chatbot",
        "description": "Development and deployment of an enterprise-grade AI chatbot for customer service with natural language processing, multi-language support, and CRM integration.",
        "deadline": "2025-04-30",
        "quantity": "1 Platform License + Development",
        "requirements": [
            "Support for 10+ languages",
            "Integration with existing CRM and helpdesk",
            "Natural language understanding",
            "Analytics dashboard",
            "Training and documentation"
        ],
        "source_id": "source-003",
        "source_name": "Tech Solutions Marketplace"
    }
]

MOCK_SOURCES = [
    {"id": "source-001", "name": "Government Procurement Portal", "url": "https://procurement.gov/rfps", "status": "active"},
    {"id": "source-002", "name": "Enterprise IT Portal", "url": "https://enterprise-it.com/tenders", "status": "active"},
    {"id": "source-003", "name": "Tech Solutions Marketplace", "url": "https://techsolutions.io/rfps", "status": "active"}
]

# API Routes
@api_router.get("/")
async def root():
    return {"message": "RFP Automation API", "version": "1.0.0"}

@api_router.get("/rfp-sources", response_model=List[RFPSource])
async def get_rfp_sources():
    return MOCK_SOURCES

@api_router.post("/rfp-sources", response_model=RFPSource)
async def create_rfp_source(source: RFPSourceCreate):
    new_source = RFPSource(**source.model_dump())
    MOCK_SOURCES.append(new_source.model_dump())
    return new_source

@api_router.get("/rfps", response_model=List[RFP])
async def get_rfps():
    return MOCK_RFPS

@api_router.get("/rfps/{rfp_id}", response_model=RFP)
async def get_rfp(rfp_id: str):
    rfp = next((r for r in MOCK_RFPS if r["id"] == rfp_id), None)
    if not rfp:
        raise HTTPException(status_code=404, detail="RFP not found")
    return rfp

@api_router.post("/workflow/execute")
async def execute_workflow(request: ExecuteWorkflowRequest):
    rfp = next((r for r in MOCK_RFPS if r["id"] == request.rfp_id), None)
    if not rfp:
        raise HTTPException(status_code=404, detail="RFP not found")
    
    execution_id = str(uuid.uuid4())
    execution = WorkflowExecution(
        id=execution_id,
        rfp_id=request.rfp_id,
        status="running",
        current_step="trigger"
    )
    
    # Simulate workflow execution
    asyncio.create_task(simulate_workflow(execution_id, rfp))
    
    return {"execution_id": execution_id, "status": "started"}

async def simulate_workflow(execution_id: str, rfp: dict):
    """Simulate the multi-agent workflow execution"""
    await asyncio.sleep(1)
    
    steps = [
        {"step": "sales_agent", "duration": 2.5},
        {"step": "deadline_validation", "duration": 1.5},
        {"step": "main_agent_context", "duration": 2.0},
        {"step": "technical_agent", "duration": 3.0},
        {"step": "pricing_agent", "duration": 2.5},
        {"step": "main_agent_assembly", "duration": 2.0},
        {"step": "complete", "duration": 1.0}
    ]
    
    for step_info in steps:
        await asyncio.sleep(step_info["duration"])

@api_router.get("/workflow/{execution_id}")
async def get_workflow_status(execution_id: str):
    # Mock response
    return {
        "execution_id": execution_id,
        "status": "completed",
        "current_step": "complete"
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()