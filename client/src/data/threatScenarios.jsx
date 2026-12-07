import { AlertTriangle, Lock, Server } from 'lucide-react';

/** Step-by-step scenarios played by the cyber threat simulator. */
export const THREAT_SCENARIOS = [
  {
    id: 1,
    title: "Phishing Email",
    icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
    difficulty: "Beginner",
    description: "Identify malicious emails trying to steal credentials",
    steps: [
      {
        type: "email",
        content: {
          subject: "Urgent: Your account will be suspended!",
          sender: "support@yourbank.com",
          body: "Click below to verify your account immediately or it will be closed.",
          link: "https://fake-bank-login.com"
        },
        correctAction: "report",
        hints: [
          "Check sender email for inconsistencies",
          "Hover over links before clicking",
          "Look for urgency/scare tactics"
        ]
      }
    ]
  },
  {
    id: 2,
    title: "Ransomware Attack",
    icon: <Lock className="w-5 h-5 text-red-400" />,
    difficulty: "Advanced",
    description: "Detect and respond to a multi-stage ransomware attack",
    steps: [
      {
        type: "download",
        content: {
          filename: "Invoice_Q3.exe",
          source: "accounting@supplier.net",
          size: "3.8MB",
          note: "You weren't expecting this file"
        },
        correctAction: "verify",
        hints: [
          "Unexpected .exe files are high risk",
          "Verify with sender through another channel",
          "Check file properties and digital signatures"
        ],
        feedback: {
          correct: "Good job verifying the suspicious file! This prevented the initial infection.",
          incorrect: "Executing unknown files can lead to ransomware installation."
        }
      },
      {
        type: "network",
        content: {
          alert: "Suspicious network activity detected",
          details: "Multiple encrypted connections to unknown IPs",
          destination: "185.143.223.47 (Russia)"
        },
        correctAction: "isolate",
        hints: [
          "Ransomware often communicates with C2 servers",
          "Unusual outbound traffic is a red flag",
          "Isolate affected systems immediately"
        ],
        feedback: {
          correct: "Correct! Isolating the system prevents lateral movement.",
          incorrect: "Allowing suspicious network traffic enables data exfiltration."
        }
      },
      {
        type: "encryption",
        content: {
          message: "Your files have been encrypted!",
          demand: "Pay 2 BTC within 48 hours to recover your data",
          extension: ".cryptolocker"
        },
        correctAction: "report",
        hints: [
          "Never pay ransoms - it funds criminal activity",
          "Report to IT security immediately",
          "Restore from backups if available"
        ],
        feedback: {
          correct: "Reporting to professionals is the right response.",
          incorrect: "Paying ransoms doesn't guarantee recovery and funds criminals."
        }
      }
    ]
  },
  {
    id: 3,
    title: "Supply Chain Attack",
    icon: <Server className="w-5 h-5 text-purple-400" />,
    difficulty: "Expert",
    description: "Identify compromised software updates",
    steps: [
      {
        type: "update",
        content: {
          software: "FinanceApp Pro",
          version: "2.3.8",
          publisher: "FinTech Solutions Inc",
          hash: "SHA256 mismatch detected"
        },
        correctAction: "quarantine",
        hints: [
          "Verify checksums before installing updates",
          "Only download from official sources",
          "Monitor for unusual post-installation behavior"
        ]
      }
    ]
  }
];
