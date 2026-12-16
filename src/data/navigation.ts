export interface NavLinkItem {
  label: string;
  href: string;
}

export interface MegaMenuColumn {
  heading: string;
  href?: string;
  items: NavLinkItem[];
}

export interface SpotlightCard {
  title: string;
  description?: string;
  href: string;
  image: string;
  ctaLabel?: string;
}

export interface MegaMenuConfig {
  id: string;
  label: string;
  href: string;
  spotlightVariant: 'full-bleed' | 'stacked-cards' | 'feature-card';
  columns: MegaMenuColumn[];
  spotlights: SpotlightCard[];
}

export const MEGA_MENUS: MegaMenuConfig[] = [
  {
    id: 'artificial-intelligence',
    label: 'Artificial Intelligence',
    href: '/artificial-intelligence',
    spotlightVariant: 'stacked-cards',
    columns: [
      {
        heading: 'AI Strategy & Advisory',
        items: [
          { label: 'AI Strategy Consulting', href: '/artificial-intelligence/ai-strategy-consulting' },
          { label: 'AI Readiness Assessment', href: '/artificial-intelligence/ai-readiness-assessment' },
          { label: 'AI Adoption Roadmaps', href: '/artificial-intelligence/ai-adoption-roadmaps' },
          { label: 'AI Use Case Discovery', href: '/artificial-intelligence/ai-use-case-discovery' },
          { label: 'AI Transformation Consulting', href: '/artificial-intelligence/ai-transformation-consulting' },
        ],
      },
      {
        heading: 'AI Development & Engineering',
        items: [
          { label: 'Custom AI Development', href: '/artificial-intelligence/custom-ai-development' },
          { label: 'Machine Learning Engineering', href: '/artificial-intelligence/machine-learning-engineering' },
          { label: 'Computer Vision Solutions', href: '/artificial-intelligence/computer-vision-solutions' },
          { label: 'Natural Language Processing', href: '/artificial-intelligence/natural-language-processing' },
          { label: 'AI Product Development', href: '/artificial-intelligence/ai-product-development' },
        ],
      },
      {
        heading: 'Generative & Agentic AI',
        items: [
          { label: 'Generative AI Development', href: '/artificial-intelligence/generative-ai-development' },
          { label: 'Autonomous AI Agents', href: '/artificial-intelligence/autonomous-ai-agents' },
          { label: 'Multi-Agent Systems', href: '/artificial-intelligence/multi-agent-systems' },
          { label: 'Enterprise AI Copilots', href: '/artificial-intelligence/enterprise-ai-copilots' },
          { label: 'Agentic Workflow Orchestration', href: '/artificial-intelligence/agentic-workflow-orchestration' },
        ],
      },
      {
        heading: 'AI Infrastructure & Operations',
        items: [
          { label: 'MLOps & LLMOps', href: '/artificial-intelligence/mlops-llmops' },
          { label: 'AgentOps', href: '/artificial-intelligence/agentops' },
          { label: 'AI Platform Engineering', href: '/artificial-intelligence/ai-platform-engineering' },
          { label: 'Model Deployment & Inference', href: '/artificial-intelligence/model-deployment-inference' },
          { label: 'AI Infrastructure Optimization', href: '/artificial-intelligence/ai-infrastructure-optimization' },
        ],
      },
      {
        heading: 'Data Engineering & Analytics',
        items: [
          { label: 'Enterprise Data Strategy', href: '/artificial-intelligence/enterprise-data-strategy' },
          { label: 'Data Engineering & Integration', href: '/artificial-intelligence/data-engineering-integration' },
          { label: 'Data Lakehouse Architecture', href: '/artificial-intelligence/data-lakehouse-architecture' },
          { label: 'Business Intelligence', href: '/artificial-intelligence/business-intelligence' },
          { label: 'Predictive & Prescriptive Analytics', href: '/artificial-intelligence/predictive-prescriptive-analytics' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'A Executive Guide to Adopting Generative AI in Day to Day Operation',
        href: '/insights',
        image: '/images/mega-menu/ai-spotlight-1.webp',
      },
      {
        title: 'Strategies for Executive AI Adoption in Generative AI Business Operations',
        href: '/insights',
        image: '/images/mega-menu/ai-spotlight-2.webp?v=2',
      },
    ],
  },
  {
    id: 'services',
    label: 'Services',
    href: '/services',
    spotlightVariant: 'full-bleed',
    columns: [
      {
        heading: 'Strategy & Consulting',
        items: [
          { label: 'Technology Strategy', href: '/services/technology-strategy' },
          { label: 'Digital Transformation Consulting', href: '/services/digital-transformation' },
          { label: 'Enterprise Architecture', href: '/services/enterprise-architecture' },
          { label: 'Business Process Optimization', href: '/services/business-process-optimization' },
          { label: 'Technical Due Diligence', href: '/services/technical-due-diligence' },
        ],
      },
      {
        heading: 'Digital Product Engineering',
        items: [
          { label: 'Product Discovery & Strategy', href: '/services/product-discovery' },
          { label: 'Digital Product Development', href: '/services/digital-product-development' },
          { label: 'Experience Engineering', href: '/services/experience-engineering' },
          { label: 'MVP & PoC Development', href: '/services/mvp-poc-development' },
          { label: 'SaaS Platform Engineering', href: '/services/saas-platform-engineering' },
        ],
      },
      {
        heading: 'Software Engineering',
        items: [
          { label: 'Custom Software Development', href: '/services/custom-software-development' },
          { label: 'Enterprise Application Development', href: '/services/enterprise-application-development' },
          { label: 'Mobile Application Engineering', href: '/services/mobile-application-engineering' },
          { label: 'Web Application Development', href: '/services/web-application-development' },
          { label: 'API & Microservices Architecture', href: '/services/api-microservices-architecture' },
        ],
      },
      {
        heading: 'Quality Engineering',
        items: [
          { label: 'Intelligent Test Automation', href: '/services/intelligent-test-automation' },
          { label: 'Functional & Integration Testing', href: '/services/functional-integration-testing' },
          { label: 'Performance Engineering', href: '/services/performance-engineering' },
          { label: 'Software Quality Assurance', href: '/services/software-quality-assurance' },
          { label: 'Reliability Engineering', href: '/services/reliability-engineering' },
        ],
      },
      {
        heading: 'Data Engineering & Analytics',
        items: [
          { label: 'Enterprise Data Strategy', href: '/services/enterprise-data-strategy' },
          { label: 'Data Engineering & Integration', href: '/services/data-engineering-integration' },
          { label: 'Data Lakehouse Architecture', href: '/services/data-lakehouse-architecture' },
          { label: 'Business Intelligence', href: '/services/business-intelligence' },
          { label: 'Predictive & Prescriptive Analytics', href: '/services/predictive-prescriptive-analytics' },
        ],
      },
      {
        heading: 'Enterprise Modernization',
        items: [
          { label: 'Legacy Application Modernization', href: '/services/legacy-modernization' },
          { label: 'Platform Reengineering', href: '/services/platform-reengineering' },
          { label: 'Application Refactoring', href: '/services/application-refactoring' },
          { label: 'Enterprise System Integration', href: '/services/enterprise-system-integration' },
          { label: 'ERP & CRM Modernization', href: '/services/erp-crm-modernization' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'Turning Generative AI Into Measurable Results For Business Leaders',
        href: '/insights',
        image: '/images/mega-menu/services-spotlight.webp',
        ctaLabel: 'Read More',
      },
    ],
  },
  {
    id: 'platforms',
    label: 'Platforms',
    href: '/platforms',
    spotlightVariant: 'feature-card',
    columns: [
      {
        heading: 'Cloud Computing',
        items: [
          { label: 'Amazon Web Services', href: '/platforms/aws' },
          { label: 'Microsoft Azure', href: '/platforms/azure' },
          { label: 'Google Cloud Platform', href: '/platforms/gcp' },
          { label: 'Oracle Cloud Infrastructure', href: '/platforms/oci' },
        ],
      },
      {
        heading: 'Enterprise Applications',
        items: [
          { label: 'Microsoft Dynamics 365', href: '/platforms/dynamics-365' },
          { label: 'Salesforce', href: '/platforms/salesforce' },
          { label: 'SAP', href: '/platforms/sap' },
          { label: 'Oracle Enterprise Applications', href: '/platforms/oracle' },
        ],
      },
      {
        heading: 'Data & Intelligence Platforms',
        items: [
          { label: 'Snowflake', href: '/platforms/snowflake' },
          { label: 'Databricks', href: '/platforms/databricks' },
          { label: 'Microsoft Fabric', href: '/platforms/microsoft-fabric' },
          { label: 'Google BigQuery', href: '/platforms/bigquery' },
        ],
      },
      {
        heading: 'Workflow & Automation',
        items: [
          { label: 'ServiceNow', href: '/platforms/servicenow' },
          { label: 'Microsoft Power Platform', href: '/platforms/power-platform' },
          { label: 'UiPath', href: '/platforms/uipath' },
          { label: 'Appian', href: '/platforms/appian' },
        ],
      },
      {
        heading: 'Digital Experience Platforms',
        items: [
          { label: 'Adobe Experience Cloud', href: '/platforms/adobe' },
          { label: 'Sitecore', href: '/platforms/sitecore' },
          { label: 'Contentful', href: '/platforms/contentful' },
          { label: 'Shopify Plus', href: '/platforms/shopify-plus' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'Agentic AI &\nGenerative Systems',
        description:
          'Engineer intelligent agents and generative AI applications capable of contextual reasoning, task execution, and workflow orchestration.',
        href: '/artificial-intelligence/generative-ai-development',
        image: '/images/home/ai-agentic.webp',
        ctaLabel: 'Read More',
      },
    ],
  },
  {
    id: 'industries',
    label: 'Industries',
    href: '/industries',
    spotlightVariant: 'feature-card',
    columns: [
      {
        heading: 'Healthcare & Public Services',
        items: [
          { label: 'Healthcare & Life Sciences', href: '/industries/healthcare' },
          { label: 'Government & Public Sector', href: '/industries/government' },
          { label: 'Pharmaceuticals', href: '/industries/pharmaceuticals' },
          { label: 'Education & Research', href: '/industries/education' },
        ],
      },
      {
        heading: 'Financial & Professional Services',
        items: [
          { label: 'Banking & Financial Services', href: '/industries/banking' },
          { label: 'Insurance', href: '/industries/insurance' },
          { label: 'Private Equity', href: '/industries/private-equity' },
          { label: 'Professional Services', href: '/industries/professional-services' },
        ],
      },
      {
        heading: 'Industrial & Infrastructure',
        items: [
          { label: 'Manufacturing & Industrial', href: '/industries/manufacturing' },
          { label: 'Energy & Utilities', href: '/industries/energy' },
          { label: 'Transportation & Logistics', href: '/industries/logistics' },
          { label: 'Automotive', href: '/industries/automotive' },
        ],
      },
      {
        heading: 'Technology & Communications',
        items: [
          { label: 'Technology & SaaS', href: '/industries/saas' },
          { label: 'Telecommunications', href: '/industries/telecom' },
          { label: 'Media & Entertainment', href: '/industries/media' },
        ],
      },
      {
        heading: 'Consumer & Commercial',
        items: [
          { label: 'Retail & Consumer Goods', href: '/industries/retail' },
          { label: 'Real Estate & PropTech', href: '/industries/proptech' },
          { label: 'Travel & Hospitality', href: '/industries/travel' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'LLM & Machine\nLearning Engineering',
        description:
          'Develop domain-specific intelligence through large language models, predictive systems, and advanced machine learning architectures.',
        href: '/artificial-intelligence/machine-learning-engineering',
        image: '/images/home/ai-llm.webp',
        ctaLabel: 'Read More',
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    href: '/insights',
    spotlightVariant: 'feature-card',
    columns: [
      {
        heading: 'Insights & Perspectives',
        items: [
          { label: 'Featured Insights', href: '/insights#featured' },
          { label: 'Technical Articles', href: '/insights#featured' },
          { label: 'Industry Perspectives', href: '/insights#perspectives' },
          { label: 'Executive Briefings', href: '/insights#briefings' },
          { label: 'Research Reports', href: '/insights#reports' },
        ],
      },
      {
        heading: 'News & Media',
        items: [
          { label: 'Newsroom', href: '/insights#briefings' },
          { label: 'Press Releases', href: '/insights#briefings' },
          { label: 'Media Coverage', href: '/insights#briefings' },
          { label: 'Company Announcements', href: '/insights#briefings' },
          { label: 'Events & Conferences', href: '/insights#events' },
        ],
      },
      {
        heading: 'Knowledge Center',
        items: [
          { label: 'Whitepapers', href: '/insights#whitepapers' },
          { label: 'eBooks', href: '/insights#ebooks' },
          { label: 'Technology Guides', href: '/insights#guides' },
          { label: 'Webinars', href: '/insights#webinars' },
          { label: 'Engineering Perspectives', href: '/insights#perspectives' },
        ],
      },
      {
        heading: 'Client Impact',
        items: [
          { label: 'Case Studies', href: '/insights#case-studies' },
          { label: 'Success Stories', href: '/insights#success-stories' },
          { label: 'Technology Solutions', href: '/services' },
          { label: 'Industry Use Cases', href: '/industries' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'AI Strategy &\nAdvisory',
        description:
          'Identify high-value AI use cases, evaluate organizational readiness, and establish technically viable AI transformation roadmaps.',
        href: '/artificial-intelligence/ai-strategy-consulting',
        image: '/images/home/ai-strategy.webp',
        ctaLabel: 'Read More',
      },
    ],
  },
  {
    id: 'company',
    label: 'Company',
    href: '/company',
    spotlightVariant: 'full-bleed',
    columns: [
      {
        heading: 'About Inceptives',
        items: [
          { label: 'About Us', href: '/about-us' },
          { label: 'Company Overview', href: '/company' },
          { label: 'Our Vision & Mission', href: '/about-us#vision-mission' },
          { label: 'Leadership', href: '/company#leadership' },
          { label: 'Our Approach', href: '/company#approach' },
        ],
      },
      {
        heading: 'Our Ecosystem',
        items: [
          { label: 'Technology Capabilities', href: '/company#capabilities' },
          { label: 'Strategic Alliances', href: '/company#alliances' },
          { label: 'Engineering Excellence', href: '/company#excellence' },
          { label: 'Responsible Innovation', href: '/company#responsible-ai' },
        ],
      },
      {
        heading: 'Connect With Us',
        items: [
          { label: 'Contact Us', href: '/#get-in-touch' },
          { label: 'Media Inquiries', href: '/#get-in-touch' },
          { label: 'Business Inquiries', href: '/#get-in-touch' },
        ],
      },
    ],
    spotlights: [
      {
        title: 'Leading Your Company Into the AI Era:\nAn Executive Playbook',
        href: '/insights',
        image: '/images/mega-menu/company-spotlight.webp',
      },
    ],
  },
];

export const DIRECT_NAV_LINKS: NavLinkItem[] = [
  { label: 'Careers', href: '/careers' },
];

export const FOOTER_OFFICES = [
  {
    country: 'USA',
    flagIcon: '/icons/flags/us.webp',
    address: '1178 Broadway, 3rd Floor New York, NY 10001 United States',
  },
  {
    country: 'London, UK',
    flagIcon: '/icons/flags/uk.webp',
    address: 'Office 1776, 60 Tottenham Court Road, Fitzrovia, London W1T 2EW',
  },
  {
    country: 'Dubai, UAE',
    flagIcon: '/icons/flags/uae.webp',
    address: 'Building A1, Dubai Digital Park, Dubai Silicon Oasis, Dubai, United Arab Emirates',
  },
  {
    country: 'Singapore',
    flagIcon: '/icons/flags/sg.webp',
    address: 'No. 7 Temasek Boulevard #12-07, Suntec Tower One Singapore 038987',
  },
];

export const FOOTER_BADGES = [
  { name: 'AWS', src: '/icons/badges/footer-aws.svg', width: 49, height: 29 },
  { name: 'Google Cloud', src: '/icons/badges/google-cloud.svg', width: 39, height: 31 },
  { name: 'Microsoft', src: '/icons/badges/footer-microsoft.svg', width: 39, height: 38 },
  { name: 'Salesforce', src: '/icons/badges/footer-salesforce.svg', width: 52, height: 36 },
  { name: 'ISO 27001', src: '/icons/badges/footer-iso-27001.svg', width: 43, height: 43 },
  { name: 'ISO 20000', src: '/icons/badges/footer-iso-20000.svg', width: 43, height: 44 },
  { name: 'ISO 9000', src: '/icons/badges/footer-iso-9000.svg', width: 44, height: 44 },
];

export const FOOTER_LEGAL_LINKS: NavLinkItem[] = [
  { label: 'Terms', href: '/terms' },
  { label: 'Privacy', href: '/privacy' },
  { label: 'AI Usage Policy', href: '/ai-usage-policy' },
  { label: 'AI Principles', href: '/ai-principles' },
];
