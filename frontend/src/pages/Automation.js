import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RFPCard } from '@/components/RFPCard';
import { WorkflowCanvas } from '@/components/WorkflowCanvas';
import { TerminalLog } from '@/components/TerminalLog';
import { AgentCard } from '@/components/AgentCard';
import { ProposalViewer } from '@/components/ProposalViewer';
import { useWorkflow } from '@/context/WorkflowContext';
import { motion } from 'framer-motion';
import { RotateCcw, Zap, Clock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function Automation() {
  const [rfps, setRfps] = useState([]);
  const [loading, setLoading] = useState(true);
  const { 
    selectedRFP, 
    workflowSteps, 
    currentStepIndex,
    isExecuting, 
    agentOutputs, 
    logs,
    executionSpeed,
    setExecutionSpeed,
    executeWorkflow, 
    resetWorkflow 
  } = useWorkflow();

  useEffect(() => {
    fetchRFPs();
  }, []);

  const fetchRFPs = async () => {
    try {
      const response = await axios.get(`${API}/rfps`);
      setRfps(response.data);
    } catch (error) {
      console.error('Error fetching RFPs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectRFP = (rfp) => {
    if (isExecuting) return;
    executeWorkflow(rfp);
  };

  const handleReset = () => {
    resetWorkflow();
  };

  const isWorkflowComplete = currentStepIndex >= workflowSteps.length - 1 && workflowSteps[workflowSteps.length - 1].status === 'completed';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="h-12 w-12 rounded-full border-2 border-primary border-t-transparent animate-spin mx-auto" />
          <p className="text-muted-foreground font-mono">Loading RFPs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" data-testid="automation-page">
      <div className="container mx-auto space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="text-4xl font-heading font-bold tracking-tight">Live Automation Demo</h1>
            <p className="text-lg text-muted-foreground mt-2">Select an RFP to trigger automated workflow execution</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="speed-mode"
                checked={executionSpeed === 'fast'}
                onCheckedChange={(checked) => setExecutionSpeed(checked ? 'fast' : 'realistic')}
                disabled={isExecuting}
                data-testid="speed-toggle"
              />
              <Label htmlFor="speed-mode" className="text-sm font-mono flex items-center gap-2">
                <Clock className="h-4 w-4" />
                {executionSpeed === 'fast' ? 'Fast Mode' : 'Realistic Mode'}
              </Label>
            </div>
            {selectedRFP && (
              <Button 
                onClick={handleReset} 
                variant="outline"
                disabled={isExecuting}
                className="font-heading uppercase tracking-wider"
                data-testid="reset-workflow-btn"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>
            )}
          </div>
        </motion.div>

        {/* Select RFP Section */}
        {!selectedRFP && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl font-heading flex items-center gap-2">
                  <Zap className="h-6 w-6 text-primary" />
                  Available RFPs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rfps.map((rfp) => (
                    <RFPCard
                      key={rfp.id}
                      rfp={rfp}
                      onSelect={handleSelectRFP}
                      isSelected={false}
                      disabled={isExecuting}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Workflow Visualization */}
        {selectedRFP && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl font-heading">Workflow Pipeline</CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">n8n-style orchestration view</p>
                </CardHeader>
                <CardContent>
                  <WorkflowCanvas />
                </CardContent>
              </Card>
            </motion.div>

            {/* Logs and Agent Output */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <TerminalLog logs={logs} />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-4"
              >
                <Card className="glass-morphism">
                  <CardHeader>
                    <CardTitle className="text-xl font-heading">Selected RFP</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <h3 className="font-heading text-lg text-primary">{selectedRFP.title}</h3>
                    <p className="text-sm text-muted-foreground">{selectedRFP.description}</p>
                    <div className="flex items-center gap-4 text-xs font-mono pt-2">
                      <span>Deadline: {selectedRFP.deadline}</span>
                      <span>•</span>
                      <span>{selectedRFP.quantity}</span>
                    </div>
                  </CardContent>
                </Card>

                {currentStepIndex >= 0 && workflowSteps[currentStepIndex] && (
                  <AgentCard
                    step={workflowSteps[currentStepIndex]}
                    output={agentOutputs[workflowSteps[currentStepIndex].id]}
                    isActive={true}
                  />
                )}
              </motion.div>
            </div>

            {/* Proposal Viewer */}
            {isWorkflowComplete && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <ProposalViewer />
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}