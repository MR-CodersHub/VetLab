/**
 * VetLab Structured Domain Content & Honest Sample Demonstration Data (ES6)
 */
(() => {
  'use strict';

  const RESEARCH_PILLARS = {
    pathology: {
      code: 'DISCIPLINE 01 // PATHOLOGY',
      title: 'Veterinary Pathology',
      summary:
        'Cellular, histological, and anatomical investigation of tissue architecture, morphological alterations, and organ-system responses across animal species.',
      focus: [
        'Digital whole-slide histology indexing and annotation workflows',
        'Tissue specimen chain-of-custody from gross examination to paraffin block',
        'Cross-species comparative cellular morphology reference cataloging'
      ],
      accent: '#0abab5'
    },
    microbiology: {
      code: 'DISCIPLINE 02 // MICROBIOLOGY',
      title: 'Veterinary Microbiology',
      summary:
        'Structured study of bacterial, fungal, and viral agents affecting companion, agricultural, and wildlife species under strict biosafety documentation.',
      focus: [
        'Culture isolation lineage tracking and phenotypic recording',
        'Antimicrobial susceptibility workflow logs and contamination audits',
        'Biosafety containment level assignment and strain archive indexing'
      ],
      accent: '#f45d48'
    },
    genetics: {
      code: 'DISCIPLINE 03 // GENETICS',
      title: 'Animal Genetics',
      summary:
        'Investigation of hereditary traits, chromosomal variation, population genetic diversity, and molecular sequencing pipelines for animal health.',
      focus: [
        'Pedigree and population genetic diversity metadata organization',
        'Nucleic acid extraction quality checkpoints and sequencing run manifests',
        'Candidate genetic marker annotation across comparative animal models'
      ],
      accent: '#22d3ee'
    },
    disease: {
      code: 'DISCIPLINE 04 // DISEASE STUDIES',
      title: 'Animal Disease Studies',
      summary:
        'Multidisciplinary study of host-pathogen interactions, immunological dynamics, transmission pathways, and preventive animal health frameworks.',
      focus: [
        'Longitudinal clinical-research observation timelines and cohort tracking',
        'One Health zoonotic interface documentation and biosecurity mapping',
        'Immune response biomarker correlation across observational study arms'
      ],
      accent: '#f6c453'
    },
    diagnostics: {
      code: 'DISCIPLINE 05 // DIAGNOSTIC RESEARCH',
      title: 'Diagnostic Research',
      summary:
        'Evaluation and refinement of analytical assay methods, specimen stabilization protocols, and laboratory instrumentation calibration workflows.',
      focus: [
        'Assay sensitivity and specificity validation documentation templates',
        'Point-of-care vs. reference laboratory method comparability tracking',
        'Reagent lot traceability and standard operating procedure version control'
      ],
      accent: '#34d399'
    }
  };

  const LIFECYCLE_STEPS = {
    intake: {
      step: 'STAGE 01',
      title: 'Controlled Specimen Intake',
      detail:
        'Samples receive unique barcoded specimen identifiers, species metadata, collection timestamp, and cold-chain temperature verification upon arrival.'
    },
    stabilize: {
      step: 'STAGE 02',
      title: 'Preparation & Stabilization',
      detail:
        'Aliquots undergo protocol-matched centrifugation, nucleic acid preservation, or histological fixation within logged biosafety workstations.'
    },
    assay: {
      step: 'STAGE 03',
      title: 'Analytical Assay Execution',
      detail:
        'Validated laboratory methods capture optical, molecular, or microscopic observations with paired calibration controls and operator sign-off.'
    },
    archive: {
      step: 'STAGE 04',
      title: 'Traceable Archive & Review',
      detail:
        'Processed datasets, residual aliquots, and audit logs link cleanly into long-term cryogenic vaults and peer-reviewable research dossiers.'
    }
  };

  const ABOUT_COMPASS = {
    transparency: {
      title: 'Methodological Transparency',
      body: 'Every laboratory workflow, deviation note, and analytical parameter is recorded cleanly so collaborators can verify exactly how an observation was generated.'
    },
    reproducibility: {
      title: 'Scientific Reproducibility',
      body: 'Standardized reagent lot logging, instrument calibration timestamps, and versioned study protocols minimize unexplained variance across runs.'
    },
    stewardship: {
      title: 'Animal Welfare Stewardship',
      body: 'Non-invasive observation, environmental enrichment, and the 3Rs framework govern study design decisions before any protocol begins.'
    },
    biosafety: {
      title: 'Biosafety Discipline',
      body: 'Clear containment zoning, directional circulation pathways, and documented decontamination logs protect researchers, animals, and communities.'
    },
    collaboration: {
      title: 'Cross-Disciplinary Inquiry',
      body: 'Pathologists, microbiologists, geneticists, and veterinary clinicians share unified specimen context rather than fragmented spreadsheets.'
    }
  };

  const ANIMAL_TRIAD = {
    replacement: {
      badge: 'PRINCIPLE 01 // REPLACEMENT',
      title: 'Replacement — Prioritizing Non-Animal & Computational Methods',
      body: 'Before proposing any in-vivo protocol, VetLab workflows prompt teams to evaluate in-vitro cell cultures, microfluidic organoid platforms, digital tissue archives, and computational physiological modeling.'
    },
    reduction: {
      badge: 'PRINCIPLE 02 // REDUCTION',
      title: 'Reduction — Maximizing Insight from Shared Cohorts & Biobanks',
      body: 'By linking specimen registries and archived cryogenic aliquots across approved studies, multiple valid scientific questions can be answered without redundant animal cohorts.'
    },
    refinement: {
      badge: 'PRINCIPLE 03 // REFINEMENT',
      title: 'Refinement — Elevating Comfort, Enrichment & Gentle Handling',
      body: 'Refinement embeds stress-minimized handling schedules, species-appropriate social and spatial enrichment, continuous veterinary observation, and non-invasive biometric telemetry.'
    }
  };

  // Strictly marked SAMPLE DEMONSTRATION ENTRIES — no fabricated real DOIs, authors, or empirical claims
  const SAMPLE_PUBLICATIONS = [
    {
      id: 'SMP-PATH-01',
      category: 'Pathology',
      year: 'Sample Format A',
      title: '[Sample Entry] Digital Morphometric Indexing Framework for Veterinary Histopathology Slides',
      scope: 'Demonstrative Manuscript Structure // Cellular Architecture',
      summary:
        'Illustrative example showing how a VetLab pathology manuscript summarizes tissue fixation consistency, digital whole-slide annotation schemas, and inter-observer review checklists. No empirical clinical data is claimed in this placeholder entry.',
      tags: ['Sample Record', 'Histology Workflow', 'Metadata Schema']
    },
    {
      id: 'SMP-MICRO-02',
      category: 'Microbiology',
      year: 'Sample Format B',
      title: '[Sample Entry] Standardized Culture Lineage & Biosafety Audit Logging in Veterinary Microbiology',
      scope: 'Demonstrative Manuscript Structure // Containment & Traceability',
      summary:
        'Representative demonstration article illustrating how VetLab organizes microbial isolate provenance, passage numbering, and sterile containment verification steps without asserting real-world diagnostic findings.',
      tags: ['Sample Record', 'Biosafety Logs', 'Isolate Registry']
    },
    {
      id: 'SMP-GEN-03',
      category: 'Genetics',
      year: 'Sample Format C',
      title: '[Sample Entry] Harmonizing Multi-Species Genomic Metadata for Hereditary Trait Archives',
      scope: 'Demonstrative Manuscript Structure // Animal Genetics',
      summary:
        'Illustrative demonstration entry detailing open-data annotation standards for sample quality metrics, allele nomenclature formatting, and ethical biobank governance.',
      tags: ['Sample Record', 'Genomic Schema', 'Biobank Ethics']
    },
    {
      id: 'SMP-DIS-04',
      category: 'Disease Studies',
      year: 'Sample Format D',
      title: '[Sample Entry] Structured Cohort Timelines in Comparative Veterinary Disease Surveillance',
      scope: 'Demonstrative Manuscript Structure // One Health',
      summary:
        'Representative example entry demonstrating how longitudinal observation events, environmental context tags, and biosecurity zone indicators are structured for multi-team review.',
      tags: ['Sample Record', 'Cohort Modeling', 'Biosecurity']
    },
    {
      id: 'SMP-DIAG-05',
      category: 'Diagnostics',
      year: 'Sample Format E',
      title: '[Sample Entry] Analytical Comparability Checklist for Veterinary Assay Method Evaluation',
      scope: 'Demonstrative Manuscript Structure // Diagnostic Research',
      summary:
        'Sample entry illustrating documentation structure for assay linearity checks, reagent lot transitions, and instrument calibration logs. Not a clinical validation claim.',
      tags: ['Sample Record', 'Assay QC', 'Method Notes']
    },
    {
      id: 'SMP-WELF-06',
      category: 'Welfare',
      year: 'Sample Format F',
      title: '[Sample Entry] Transparent Reporting Matrix for 3Rs Refinement & Enrichment Monitoring',
      scope: 'Demonstrative Manuscript Structure // Animal Welfare',
      summary:
        'Illustrative template demonstrating how animal care observations, environmental enrichment logs, and non-invasive telemetry milestones are documented openly for governance review.',
      tags: ['Sample Record', '3Rs Transparency', 'Care Logs']
    }
  ];

  const FACILITY_PROFILES = {
    containment: {
      code: 'PROFILE 01 // CONTAINMENT MODULE',
      title: 'Biosafety Containment Environment Profile',
      desc: 'Reference laboratory module configured for negative pressure differential logging, pass-through airlock sequencing, and dedicated biological sample intake separation.',
      specs: [
        'Directional airflow pressure-gradient tracking interface',
        'Interlocked entry-exit access & PPE protocol prompts',
        'Dedicated bio-waste decontamination manifest logging'
      ]
    },
    molecular: {
      code: 'PROFILE 02 // MOLECULAR SUITE',
      title: 'Molecular Biology & Sequencing Wing Profile',
      desc: 'Clean-zone structural template separating pre-amplification reagent preparation from nucleic acid extraction and thermal analysis rooms to safeguard assay purity.',
      specs: [
        'Unidirectional sample-to-amplification room zoning',
        'Benchtop reagent lot & thermal profile ledger support',
        'Ambient temperature & humidity threshold monitoring UI'
      ]
    },
    microscopy: {
      code: 'PROFILE 03 // IMAGING & HISTOLOGY',
      title: 'Histopathology & Optical Microscopy Bay Profile',
      desc: 'Low-vibration darkfield and optical microscopy environment profile designed around slide preparation benches, staining workflows, and digital image archiving.',
      specs: [
        'Slide barcode pairing with digital imaging sessions',
        'Ventilated reagent preparation station checklists',
        'Calibration target verification log before imaging batches'
      ]
    },
    cryobank: {
      code: 'PROFILE 04 // CRYO REPOSITORY',
      title: 'Cryogenic Biobank & Specimen Vault Profile',
      desc: 'Long-term specimen preservation blueprint supporting rack-box-vial coordinate indexing, thermal excursion alert rules, and withdrawal authorization records.',
      specs: [
        '3-tier spatial coordinate tracking (Tank / Rack / Vial)',
        'Simulated threshold alert thresholds for cold-chain safety',
        'Audited sample withdrawal & split-aliquot genealogy'
      ]
    }
  };

  window.VetLab = window.VetLab || {};
  window.VetLab.Data = {
    RESEARCH_PILLARS,
    LIFECYCLE_STEPS,
    ABOUT_COMPASS,
    ANIMAL_TRIAD,
    SAMPLE_PUBLICATIONS,
    FACILITY_PROFILES
  };
})();
