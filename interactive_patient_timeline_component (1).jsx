import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

// Vitals trend
const vitalsData = [
  { time: "Initial", temp: 100.2, hr: 88, bp: 138 },
  { time: "C1", temp: 37.4, hr: 82, bp: 128 },
  { time: "C2", temp: 36.9, hr: 78, bp: 124 },
  { time: "C3", temp: 36.8, hr: 76, bp: 122 },
  { time: "C4", temp: 36.8, hr: 76, bp: 122 },
  { time: "C5", temp: 36.7, hr: 75, bp: 120 },
  { time: "C6", temp: 36.7, hr: 74, bp: 120 },
  { time: "Post-Tx", temp: 36.6, hr: 72, bp: 118 },
  { time: "6mo", temp: 36.6, hr: 72, bp: 118 },
  { time: "1yr", temp: 36.6, hr: 70, bp: 118 }
];

// Full referral note (safe separate state toggle)
const fullReferralNote = `Patient: John Davis, 62M
Chief Complaint: Swollen lymph nodes and fatigue x2 months

HPI: Progressive painless cervical lymphadenopathy with fatigue, 12 lb weight loss, fevers, night sweats.
PMH: HTN, T2DM, HLD
Social: Former smoker, lives with spouse

Exam: Cervical + axillary LAD, splenomegaly
Labs: Mild anemia, elevated LDH/ESR
Imaging: Diffuse lymphadenopathy, splenomegaly
Biopsy: CD20+ DLBCL, high Ki-67
Staging: Stage III, B symptoms, IPI intermediate risk

Plan: R-CHOP x6 cycles with interim PET`;

// Multi-lane structure
const lanes = {
  referral: [
    { time: "Initial", title: "Patient Profile", note: "John Davis, 62M, retired electrician, PMH: HTN, T2DM, HLD. Former smoker. ECOG 1." },
    { time: "Initial", title: "Chief Complaint", note: "2 months of painless cervical lymphadenopathy with fatigue." },
    { time: "Initial", title: "B Symptoms", note: "Weight loss (~12 lbs), fevers, drenching night sweats." },
    { time: "Initial", title: "Physical Exam", note: "Cervical + axillary lymphadenopathy, mild splenomegaly." },
    { time: "Initial", title: "Diagnostics", note: "Anemia, elevated LDH/ESR; CT shows diffuse lymphadenopathy and splenomegaly." },
    { time: "Initial", title: "Biopsy", note: "CD20+ DLBCL, high Ki-67; no bone marrow involvement." },
    { time: "Initial", title: "Staging", note: "Ann Arbor Stage III with B symptoms; intermediate-risk IPI." },
    { time: "Initial", title: "Initial Plan", note: "R-CHOP x6 cycles with interim PET after 2–3 cycles." },
  ],
  treatment: [
    { time: "C1D1", title: "R-CHOP Initiation", note: "Full-dose R-CHOP started." },
    { time: "C2D1", title: "Dose Reduction", note: "Vincristine reduced." },
    { time: "C3D1", title: "Vincristine Held", note: "Shift to R-CHP-like regimen." },
    { time: "C4D1", title: "Continue Modified Therapy", note: "Maintain regimen without vincristine." },
    { time: "C5D1", title: "Continue Modified Therapy", note: "R-CHOP backbone continued; vincristine remains held." },
    { time: "C6D1", title: "Final Cycle Completed", note: "R-CHOP backbone completed without vincristine; therapy concluded." },
  ],
  response: [
    { time: "C2D1", title: "Clinical Response", note: "B symptoms resolved, nodes shrinking." },
    { time: "C3D1", title: "CMR Achieved (Interim)", note: "PET Deauville 3." },
    { time: "C4D1", title: "Sustained Response", note: "No palpable disease." },
    { time: "C5D1", title: "Ongoing Remission", note: "Continued excellent response; no clinical evidence of disease." },
    { time: "Post-C6", title: "Complete Remission", note: "End-of-treatment PET Deauville 2 → Complete Metabolic Response." },
  ],
  toxicity: [
    { time: "C1", title: "Infusion Reaction", note: "Mild rituximab reaction." },
    { time: "C2D1", title: "CIPN Begins", note: "Grade 1–2 neuropathy." },
    { time: "C3D1", title: "CIPN Worsens", note: "Grade 2–3 neuropathy." },
    { time: "C4D1", title: "Stable CIPN", note: "No further progression." },
    { time: "C5D1", title: "Persistent CIPN", note: "Grade 2 neuropathy stable." },
    { time: "C6D1", title: "Stable CIPN", note: "Neuropathy unchanged; cumulative but non-progressive." },
  ],
  labs: [
    { time: "C1", title: "Baseline Labs", note: "Mild anemia, elevated LDH." },
    { time: "C2", title: "Stable Counts", note: "ANC stable, mild anemia." },
    { time: "C3", title: "Mild Cytopenias", note: "Expected chemo effect." },
    { time: "C4", title: "Stable Labs", note: "No critical abnormalities." },
    { time: "C5", title: "Ongoing Cytopenias", note: "WBC 4.6, ANC 2.3, Hgb 10.6, Plt 160." },
    { time: "C6", title: "End-of-Therapy Labs", note: "WBC 4.3, ANC 2.1, Hgb 10.2, Plt 150 – stable chemo-related trends." },
  ],
  milestones: [
    { time: "C3", title: "Interim PET", note: "Deauville 3 → Complete Metabolic Response." },
    { time: "C6", title: "Final Cycle", note: "Completion of planned 6 cycles." },
    { time: "Post-C6", title: "End-of-Treatment PET", note: "Deauville 2 → Complete remission confirmed." },
    { time: "Surveillance", title: "Transition to Follow-Up", note: "H&P + labs every 3–6 months; no further therapy indicated." },
  ],
  survivorship: [
    { time: "0–2 yrs", title: "High-Risk Surveillance", note: "Visits q3–4 mo with H&P, CBC/CMP ± LDH; image only if indicated." },
    { time: "3–5 yrs", title: "Reduced Surveillance", note: "Visits q6 months; symptom-driven imaging." },
    { time: ">5 yrs", title: "Long-Term Follow-Up", note: "Annual visits or transition to primary care." },
    { time: "Cardiac", title: "Cardiotoxicity Monitoring", note: "Echo at 6–12 months post-therapy; monitor for HF symptoms; optimize BP/lipids/exercise." },
    { time: "Heme", title: "Secondary Malignancy Vigilance", note: "CBC monitoring for t-MDS/AML (2–5 yrs); age-appropriate cancer screening." },
    { time: "Neuro", title: "CIPN Recovery", note: "Gradual improvement over 6–12+ months; continue duloxetine; PT/OT; safety counseling." },
    { time: "Immune", title: "Immune Recovery", note: "Recovery over 3–12 months; resume influenza/COVID vaccines; avoid live vaccines until cleared." },
    { time: "QoL", title: "Psychosocial & Lifestyle", note: "Screen for anxiety/depression; encourage ≥150 min/week activity; Mediterranean diet; avoid tobacco/excess alcohol." },
    { time: "Relapse", title: "Relapse Awareness", note: "Highest risk in first 2 yrs; report B symptoms or new lymphadenopathy promptly." },
  ],
};

export default function PatientTimeline() {
  const [openKey, setOpenKey] = useState(null);
  const [showReferralFull, setShowReferralFull] = useState(false);

  const renderLane = (laneKey, title) => (
    <Card className="rounded-2xl shadow-md">
      <CardContent className="p-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="text-lg font-semibold">{title}</h2>
          {laneKey === "referral" && (
            <Button size="sm" variant="secondary" onClick={() => setShowReferralFull(!showReferralFull)}>
              {showReferralFull ? "Hide Full Note" : "View Full Note"}
            </Button>
          )}
        </div>

        {laneKey === "referral" && showReferralFull && (
          <div className="mb-4 p-3 border rounded-lg bg-gray-50 text-sm whitespace-pre-line">
            {fullReferralNote}
          </div>
        )}
        <div className="space-y-3">
          {lanes[laneKey].map((item, index) => {
            const key = `${laneKey}-${index}`;
            return (
              <motion.div key={key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex justify-between items-center border-b pb-2">
                  <div>
                    <p className="text-sm text-gray-500">{item.time}</p>
                    <p className="font-medium">{item.title}</p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setOpenKey(openKey === key ? null : key)}
                  >
                    {openKey === key ? "Hide" : "View"}
                  </Button>
                </div>
                {openKey === key && (
                  <motion.div className="mt-2 text-sm text-gray-700" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    {item.note}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">Oncology Timeline – Multi-Lane View</h1>

      {/* Vitals */}
      <Card className="shadow-lg rounded-2xl">
        <CardContent className="p-4">
          <h2 className="text-lg font-semibold mb-2">Vitals & Longitudinal Course (Treatment → Survivorship)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={vitalsData}>
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="temp" strokeWidth={2} />
              <Line type="monotone" dataKey="hr" strokeWidth={2} />
              <Line type="monotone" dataKey="bp" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Lanes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderLane("referral", "Initial Referral & Diagnosis")}
        {renderLane("treatment", "Treatment")}
        {renderLane("response", "Response")}
        {renderLane("toxicity", "Toxicity")}
        {renderLane("labs", "Labs")}
        {renderLane("milestones", "Milestones")}
        {renderLane("survivorship", "Survivorship")}
      </div>
    </div>
  );
}
