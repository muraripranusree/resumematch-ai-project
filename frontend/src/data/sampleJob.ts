export interface SampleJob {
  id: string;
  label: string;
  role: string;
  description: string;
}

export const SAMPLE_JOBS: SampleJob[] = [
  {
    id: 'fullstack-cloud-ai',
    label: 'Full-Stack & Cloud',
    role: 'Senior Full-Stack Engineer — Cloud & AI Platform',
    description: `Senior Full-Stack Engineer - Cloud & AI Platform

We are looking for a Senior Full-Stack Engineer to build and scale customer-facing analytics tools and AI-assisted workflows.

Responsibilities:
- Design and maintain high-reliability backend services using Python, FastAPI, and PostgreSQL.
- Build intuitive, responsive frontends in React, TypeScript, and Tailwind CSS.
- Deploy and monitor containerized workloads on AWS using Docker, Kubernetes, and Terraform.
- Implement asynchronous processing pipelines with Redis and Apache Kafka.
- Integrate machine learning workflows using scikit-learn, LLMs, and RAG pipelines.
- Write clean, well-tested code using Pytest, Jest, Playwright, and CI/CD pipelines.
- Lead system design discussions, mentor junior engineers, and perform code reviews in an Agile environment.

Requirements:
- Strong proficiency in Python, TypeScript, React, SQL, and REST APIs.
- Experience with PostgreSQL, Redis, Docker, and GitHub Actions.
- Experience with AWS, Kubernetes, Terraform, and observability tools such as Datadog or Grafana.
- Familiarity with GraphQL, Elasticsearch, or Apache Kafka is a strong plus.
- Strong communication skills and a track record of shipping measurable impact.`,
  },
  {
    id: 'data-ml-engineer',
    label: 'Data / ML Engineer',
    role: 'Machine Learning Engineer — NLP & Analytics',
    description: `Machine Learning Engineer - NLP & Analytics

Join our data science team to develop production machine learning models, document understanding pipelines, and analytics dashboards.

Responsibilities:
- Build end-to-end NLP pipelines using Python, scikit-learn, PyTorch, and Hugging Face.
- Extract structured information from unstructured PDFs and documents using PyMuPDF and ETL workflows.
- Deploy model inference APIs with FastAPI, Docker, and Kubernetes on Google Cloud.
- Design feature engineering workflows with Pandas, NumPy, SQL, and Apache Spark.
- Evaluate experiments using statistics, A/B testing, and automated Pytest suites.
- Communicate findings clearly to stakeholders using data visualization dashboards.

Requirements:
- Strong skills in Python, SQL, Machine Learning, NLP, scikit-learn, Pandas, and NumPy.
- Experience with Docker, FastAPI, Git, CI/CD, and cloud platforms (GCP or AWS).
- Familiarity with PyTorch, LangChain, LLMs, and Snowflake is a plus.
- Bachelor's degree in Computer Science, Data Science, or equivalent practical experience.`,
  },
];
