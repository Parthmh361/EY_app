import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Download, FileText, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWorkflow } from '@/context/WorkflowContext';

export const ProposalViewer = () => {
  const { agentOutputs, selectedRFP } = useWorkflow();

  const pricing = agentOutputs.pricing_agent;
  const technical = agentOutputs.technical_agent;

  if (!pricing || !technical) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <Card className="border-green-500/50 neon-glow" data-testid="proposal-viewer">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-400" />
              <div>
                <CardTitle className="text-2xl font-heading text-primary">RFP Response Ready</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Proposal generated successfully</p>
              </div>
            </div>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-heading uppercase tracking-wider" data-testid="download-proposal-btn">
              <Download className="h-4 w-4 mr-2" />
              Download Proposal
            </Button>
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-heading flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Technical Solution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-2">Matched Product</p>
              <p className="text-lg font-semibold">{technical.product_name}</p>
              <p className="text-sm text-primary font-mono">SKU: {technical.matched_sku}</p>
            </div>
            <div>
              <p className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-2">Match Score</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${technical.match_percentage}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full bg-gradient-to-r from-primary to-green-500"
                  />
                </div>
                <span className="text-2xl font-heading text-primary">{technical.match_percentage}%</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-mono uppercase tracking-wider text-muted-foreground mb-2">Specifications</p>
              <ul className="space-y-2">
                {technical.specifications.map((spec, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-green-400 mt-0.5 flex-shrink-0" />
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-heading flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Pricing Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="glass-morphism rounded-lg p-4 space-y-3">
              {pricing.breakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b border-white/10 last:border-0">
                  <span className="text-sm">{item.item}</span>
                  <span className="font-mono font-semibold">${item.cost.toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="glass-morphism rounded-lg p-4 bg-primary/10 border border-primary/30">
              <div className="flex items-center justify-between">
                <span className="text-lg font-heading uppercase tracking-wider">Total Project Cost</span>
                <span className="text-3xl font-heading text-primary">${pricing.total_project_cost.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
};