import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const WorkflowContext = createContext();

export const useWorkflow = () => {
  const context = useContext(WorkflowContext);
  if (!context) {
    throw new Error('useWorkflow must be used within WorkflowProvider');
  }
  return context;
};

const WORKFLOW_STEPS = [
  { id: 'trigger', name: 'Automated Trigger', status: 'idle', agent: 'System' },
  { id: 'sales_agent', name: 'RFP Extraction', status: 'idle', agent: 'Sales Agent' },
  { id: 'deadline_validation', name: 'Deadline Validation', status: 'idle', agent: 'Main Agent' },
  { id: 'main_agent_context', name: 'Context Preparation', status: 'idle', agent: 'Main Agent' },
  { id: 'technical_agent', name: 'SKU Matching', status: 'idle', agent: 'Technical Agent' },
  { id: 'pricing_agent', name: 'Cost Estimation', status: 'idle', agent: 'Pricing Agent' },
  { id: 'main_agent_assembly', name: 'Proposal Assembly', status: 'idle', agent: 'Main Agent' },
  { id: 'complete', name: 'Complete', status: 'idle', agent: 'System' }
];

export const WorkflowProvider = ({ children }) => {
  const [selectedRFP, setSelectedRFP] = useState(null);
  const [executionId, setExecutionId] = useState(null);
  const [workflowSteps, setWorkflowSteps] = useState(WORKFLOW_STEPS);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isExecuting, setIsExecuting] = useState(false);
  const [agentOutputs, setAgentOutputs] = useState({});
  const [logs, setLogs] = useState([]);
  const [executionSpeed, setExecutionSpeed] = useState('realistic'); // 'realistic' or 'fast'

  const addLog = useCallback((message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, timestamp: new Date().toISOString() }]);
  }, []);

  const executeWorkflow = useCallback(async (rfp) => {
    if (isExecuting) return;
    
    setSelectedRFP(rfp);
    setIsExecuting(true);
    setCurrentStepIndex(0);
    setWorkflowSteps(WORKFLOW_STEPS.map(s => ({ ...s, status: 'idle' })));
    setAgentOutputs({});
    setLogs([]);
    
    addLog(`Starting workflow for RFP: ${rfp.title}`, 'success');

    try {
      const response = await axios.post(`${API}/workflow/execute`, { rfp_id: rfp.id });
      setExecutionId(response.data.execution_id);
      
      // Simulate step-by-step execution
      await simulateSteps(rfp);
    } catch (error) {
      addLog(`Error: ${error.message}`, 'error');
      setIsExecuting(false);
    }
  }, [isExecuting, addLog]);

  const simulateSteps = async (rfp) => {
    const delays = executionSpeed === 'fast' ? [500, 800, 600, 1000, 900, 700, 500] : [2000, 2500, 1500, 2000, 3000, 2500, 2000];
    
    // Step 0: Trigger
    await executeStep(0, delays[0], () => {
      addLog('Automated trigger activated', 'info');
      addLog('Scanning RFP sources...', 'info');
      return { triggered: true, rfp_id: rfp.id };
    });

    // Step 1: Sales Agent - RFP Extraction
    await executeStep(1, delays[1], () => {
      addLog('Sales Agent: Extracting RFP details...', 'info');
      addLog('Sales Agent: Parsing document structure...', 'info');
      addLog('Sales Agent: Extraction complete', 'success');
      return {
        title: rfp.title,
        description: rfp.description,
        deadline: rfp.deadline,
        quantity: rfp.quantity,
        requirements: rfp.requirements
      };
    });

    // Step 2: Deadline Validation
    await executeStep(2, delays[2], () => {
      const deadlineDate = new Date(rfp.deadline);
      const today = new Date();
      const daysRemaining = Math.ceil((deadlineDate - today) / (1000 * 60 * 60 * 24));
      const isValid = daysRemaining >= 7;
      
      addLog(`Main Agent: Validating deadline (${daysRemaining} days remaining)...`, 'info');
      addLog(isValid ? 'Main Agent: Deadline ACCEPTED' : 'Main Agent: Deadline REJECTED', isValid ? 'success' : 'warning');
      
      if (!isValid) {
        addLog('Workflow terminated: Insufficient time', 'error');
        setIsExecuting(false);
        return null;
      }
      
      return { deadline_valid: true, days_remaining: daysRemaining };
    });

    // Step 3: Main Agent - Context Preparation
    await executeStep(3, delays[3], () => {
      addLog('Main Agent: Preparing technical context...', 'info');
      addLog('Main Agent: Analyzing requirements...', 'info');
      addLog('Main Agent: Context prepared', 'success');
      return {
        technical_context: [
          'Cloud infrastructure requirements',
          'Scalability needs: 5000+ users',
          'Integration points: ERP, Mobile'
        ],
        pricing_context: [
          'Enterprise license tier',
          'Support level: 24/7',
          'Implementation services required'
        ]
      };
    });

    // Step 4: Technical Agent - SKU Matching
    await executeStep(4, delays[4], () => {
      addLog('Technical Agent: Searching product catalog...', 'info');
      addLog('Technical Agent: Matching specifications...', 'info');
      addLog('Technical Agent: SKU match found', 'success');
      return {
        matched_sku: 'ENT-CRM-5K-001',
        product_name: 'Enterprise CRM Platform',
        match_percentage: 94,
        specifications: [
          'Supports 10,000 concurrent users',
          'Multi-platform integration API',
          'Advanced analytics suite',
          'Mobile iOS & Android apps',
          '99.9% SLA with 24/7 support'
        ],
        justification: 'Perfect match for requirements with capacity headroom'
      };
    });

    // Step 5: Pricing Agent - Cost Estimation
    await executeStep(5, delays[5], () => {
      addLog('Pricing Agent: Calculating license costs...', 'info');
      addLog('Pricing Agent: Adding service costs...', 'info');
      addLog('Pricing Agent: Estimation complete', 'success');
      return {
        unit_price: 125000,
        implementation_cost: 35000,
        annual_support: 22000,
        training: 8000,
        total_project_cost: 190000,
        breakdown: [
          { item: 'Enterprise License (5000 users)', cost: 125000 },
          { item: 'Implementation & Integration', cost: 35000 },
          { item: 'Annual Support (24/7)', cost: 22000 },
          { item: 'Training & Documentation', cost: 8000 }
        ]
      };
    });

    // Step 6: Main Agent - Proposal Assembly
    await executeStep(6, delays[6], () => {
      addLog('Main Agent: Assembling final proposal...', 'info');
      addLog('Main Agent: Generating executive summary...', 'info');
      addLog('Main Agent: Proposal ready for review', 'success');
      return {
        proposal_id: 'PROP-' + Date.now(),
        status: 'ready',
        sections: ['Executive Summary', 'Technical Specification', 'Pricing', 'Timeline', 'Terms']
      };
    });

    // Step 7: Complete
    await executeStep(7, delays[0], () => {
      addLog('Workflow completed successfully', 'success');
      addLog('RFP response is ready for submission', 'success');
      setIsExecuting(false);
      return { completed: true };
    });
  };

  const executeStep = async (stepIndex, delay, outputGenerator) => {
    // Mark step as running
    setCurrentStepIndex(stepIndex);
    setWorkflowSteps(prev => prev.map((s, i) => 
      i === stepIndex ? { ...s, status: 'running' } : s
    ));

    // Simulate processing
    await new Promise(resolve => setTimeout(resolve, delay));

    // Generate output
    const output = outputGenerator();
    if (output === null) return; // Early termination

    // Mark step as complete
    setWorkflowSteps(prev => prev.map((s, i) => 
      i === stepIndex ? { ...s, status: 'completed' } : s
    ));
    
    // Store output
    setAgentOutputs(prev => ({
      ...prev,
      [workflowSteps[stepIndex].id]: output
    }));
  };

  const resetWorkflow = useCallback(() => {
    setSelectedRFP(null);
    setExecutionId(null);
    setWorkflowSteps(WORKFLOW_STEPS.map(s => ({ ...s, status: 'idle' })));
    setCurrentStepIndex(-1);
    setIsExecuting(false);
    setAgentOutputs({});
    setLogs([]);
  }, []);

  const value = {
    selectedRFP,
    setSelectedRFP,
    executionId,
    workflowSteps,
    currentStepIndex,
    isExecuting,
    agentOutputs,
    logs,
    executionSpeed,
    setExecutionSpeed,
    executeWorkflow,
    resetWorkflow,
    addLog
  };

  return <WorkflowContext.Provider value={value}>{children}</WorkflowContext.Provider>;
};