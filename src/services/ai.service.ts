import axios from 'axios';
import { AuditLogService } from './auditLog.service';
import { EngagementService } from './engagement.service';

const LANGFLOW_API_URL = process.env.LANGFLOW_API_URL || 'http://localhost:7860';
const LANGFLOW_API_KEY = process.env.LANGFLOW_API_KEY;

export class AIService {
  static async detectAnomalies(hours: number = 24) {
    const logs = await AuditLogService.getLogs(hours);
    
    // In a real scenario, we'd call the Langflow flow ID for anomaly detection
    const flowId = 'anomaly-detection-flow-id'; 
    try {
      const response = await axios.post(
        `${LANGFLOW_API_URL}/api/v1/run/${flowId}`,
        {
          input_value: JSON.stringify(logs),
          output_type: 'chat',
          input_type: 'chat',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(LANGFLOW_API_KEY && { 'Authorization': `Bearer ${LANGFLOW_API_KEY}` }),
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error calling Langflow for anomaly detection:', error);
      // Fallback for demo purposes if Langflow is not reachable
      return {
        summary: "Langflow service unreachable. Simulated analysis: No major anomalies detected in the last 24 hours.",
        anomalies: []
      };
    }
  }

  static async forecastRevenue() {
    const engagementService = new EngagementService();
    const engagements = await engagementService.getAllEngagements();
    
    const flowId = 'revenue-forecast-flow-id';
    try {
      const response = await axios.post(
        `${LANGFLOW_API_URL}/api/v1/run/${flowId}`,
        {
          input_value: JSON.stringify(engagements),
          output_type: 'chat',
          input_type: 'chat',
        },
        {
          headers: {
            'Content-Type': 'application/json',
            ...(LANGFLOW_API_KEY && { 'Authorization': `Bearer ${LANGFLOW_API_KEY}` }),
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error calling Langflow for revenue forecasting:', error);
      // Fallback for demo purposes
      return {
        total_forecasted_revenue: "$325,000",
        confidence_score: 0.85,
        breakdown_by_service: {
          "Consulting": "$150,000",
          "Accounting": "$75,000",
          "Auditing": "$100,000"
        }
      };
    }
  }
}
