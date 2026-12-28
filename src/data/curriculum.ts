export interface TopicItem {
  id: string;
  title: string;
  summary: string;
  easyExplanation: string;
  analogy: string;
  details: string[];
  keyTerms: Array<{ term: string; meaning: string }>;
  codeSnippet?: { label: string; code: string };
  providerMap?: {
    aws: string;
    azure: string;
    gcp: string;
  };
  examTip: string;
}

export interface CourseUnit {
  id: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4';
  number: string;
  title: string;
  shortTitle: string;
  hours: number;
  outcomeCode: 'CO1' | 'CO2' | 'CO3' | 'CO4';
  overview: string;
  useCase: string;
  useCaseSolution: string;
  image: string;
  imageAlt: string;
  gojoNote: string;
  topics: TopicItem[];
}

export interface CourseOutcome {
  code: 'CO1' | 'CO2' | 'CO3' | 'CO4';
  description: string;
  unitIds: Array<'unit-1' | 'unit-2' | 'unit-3' | 'unit-4'>;
}

export interface QuizQuestion {
  id: string;
  unitId: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4';
  outcomeCode: 'CO1' | 'CO2' | 'CO3' | 'CO4';
  difficulty: 'Core' | 'Applied' | 'Exam';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface StarterFlashcard {
  id: string;
  unitId: 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4';
  question: string;
  answer: string;
  hint: string;
}

export interface GojoQuote {
  id: string;
  quote: string;
  context: string;
}

export const ASSETS = {
  heroPortrait: '/src/assets/images/gojo_hero_portrait_1798465845086.jpg',
  sixEyes: '/src/assets/images/gojo_six_eyes_1798465843947.jpg',
  cloudDomain: '/src/assets/images/gojo_cloud_domain_1798465844387.jpg',
  voidEnergy: '/src/assets/images/gojo_void_energy_1798465846015.jpg',
  blindfoldReveal: '/src/assets/images/gojo_blindfold_reveal_1798465843149.jpg',
} as const;

export const GOJO_QUOTES: GojoQuote[] = [
  {
    id: 'q1',
    quote: 'Don’t worry about the exam syllabus — break it down piece by piece until nothing can touch you.',
    context: 'Limitless focus',
  },
  {
    id: 'q2',
    quote: 'Throughout the cloud and the console, you alone can master every layer you choose to understand.',
    context: 'Daily momentum',
  },
  {
    id: 'q3',
    quote: 'When a concept feels overwhelming, zoom out like the Six Eyes. Architecture is just clear patterns.',
    context: 'Systems thinking',
  },
  {
    id: 'q4',
    quote: 'Small consistent study streaks beat last-minute cramming every single time. Keep going.',
    context: 'Streak discipline',
  },
  {
    id: 'q5',
    quote: 'Mistakes in a practice quiz are just free intel. Fix them now so the real test feels effortless.',
    context: 'Active recall',
  },
  {
    id: 'q6',
    quote: 'Automation is your Infinity barrier — build the pipeline once, and repetitive toil never lands.',
    context: 'DevOps mindset',
  },
];

export const COURSE_OUTCOMES: CourseOutcome[] = [
  {
    code: 'CO1',
    description: 'Understand cloud fundamentals, service and deployment models, virtualization, and Docker.',
    unitIds: ['unit-1', 'unit-2'],
  },
  {
    code: 'CO2',
    description: 'Explain and apply DevOps principles including CI/CD pipeline practices.',
    unitIds: ['unit-3'],
  },
  {
    code: 'CO3',
    description: 'Deploy and manage applications on major cloud platforms via automation and IaC.',
    unitIds: ['unit-3', 'unit-4'],
  },
  {
    code: 'CO4',
    description: 'Implement basic CI/CD pipelines for application build, testing, and deployment.',
    unitIds: ['unit-3', 'unit-4'],
  },
];

export const COURSE_UNITS: CourseUnit[] = [
  {
    id: 'unit-1',
    number: '01',
    title: 'Foundations of Cloud',
    shortTitle: 'Cloud Foundations',
    hours: 13,
    outcomeCode: 'CO1',
    overview:
      'Build rock-solid intuition for what cloud computing truly is, how IaaS/PaaS/SaaS shift operational responsibility, how deployment models balance privacy vs agility, and how AWS, Azure, and GCP organize global infrastructure.',
    useCase: 'Selecting the optimal cloud model for privacy-sensitive enterprise workloads.',
    useCaseSolution:
      'Healthcare and banking firms often pair a Private Cloud for regulated patient/ledger records with a Public Cloud (Hybrid model) for elastic analytics and customer-facing web portals, enforcing encryption, IAM least privilege, and VPC peering.',
    image: ASSETS.cloudDomain,
    imageAlt: 'Silver-haired sorcerer overlooking luminous floating cloud monoliths',
    gojoNote: 'See the boundary between what you manage and what the cloud absorbs. Once that clicks, Unit 1 is easy.',
    topics: [
      {
        id: 'u1-t1',
        title: 'Cloud definition, characteristics, benefits & challenges',
        summary:
          'Cloud computing delivers on-demand compute, storage, databases, and networking over the internet with pay-as-you-go pricing.',
        easyExplanation:
          'Instead of buying expensive physical servers, putting them in a cold office room, and hiring someone to replace broken hard drives, you simply rent computing power from giant data centers over the internet. You click a button, get a server in 30 seconds, use it for as long as you need, and only pay for what you actually use.',
        analogy:
          'Electricity grid vs home generator: You don’t build a power plant in your backyard just to turn on a lamp. You plug into the wall socket, use electricity when you need it, and pay a monthly metered bill. Cloud computing is the exact same idea for servers and storage.',
        details: [
          'Five NIST essential characteristics: (1) On-demand self-service — launch resources yourself without calling support. (2) Broad network access — reach services from laptops, phones, or tablets anywhere. (3) Resource pooling — providers share giant hardware pools across customers safely (multi-tenancy). (4) Rapid elasticity — automatically grow during rush hours and shrink back down at night. (5) Measured service — pay only for CPU, GB, and bandwidth consumed.',
          'Core benefits: Shifts CapEx (huge upfront purchase) to OpEx (flexible monthly bill), eliminates waiting weeks for hardware delivery, gives global reach across continents, and makes backups and disaster recovery affordable.',
          'Key challenges: Vendor lock-in (hard to move proprietary services between clouds), surprise bills if idle resources are left running, misconfigured security buckets/firewalls, data residency laws, and internet dependency.',
        ],
        keyTerms: [
          { term: 'CapEx vs OpEx', meaning: 'Buying servers upfront (Capital Expense) vs paying monthly as you use them (Operating Expense).' },
          { term: 'Multi-Tenancy', meaning: 'Many customers safely share the same physical hardware while staying logically isolated.' },
          { term: 'Rapid Elasticity', meaning: 'Growing and shrinking servers automatically to match real-time user traffic.' },
          { term: 'Vendor Lock-In', meaning: 'Getting tied so tightly to one cloud’s unique tools that switching providers becomes expensive.' },
        ],
        examTip: 'Always memorize all 5 NIST characteristics—exams frequently ask which one distinguishes automatic scaling (elasticity) from metered billing (measured service).',
      },
      {
        id: 'u1-t2',
        title: 'Service models: IaaS, PaaS, and SaaS',
        summary:
          'Each service model trades direct control for lower management overhead along the infrastructure-to-application stack.',
        easyExplanation:
          'Cloud comes in three flavors depending on how much work YOU want to do vs how much work the cloud provider does for you. With IaaS you get a blank rented server and set up everything inside it. With PaaS you just upload your code and the provider runs the server for you. With SaaS you just open a website and start using finished software right away.',
        analogy:
          'Pizza as a Service: On-Premises = make pizza from scratch at home (buy flour, own oven). IaaS = buy dough & toppings, bake in your kitchen. PaaS = order hot delivery pizza, eat at your dining table. SaaS = dine at a restaurant—sit down, eat, leave with zero dishes to wash!',
        details: [
          'IaaS (Infrastructure as a Service): You rent virtual machines, networks, and disks. You choose and patch the OS (Ubuntu/Windows), install Python/Node, and deploy your app. Best when you need full system control.',
          'PaaS (Platform as a Service): The provider handles servers, OS patching, load balancing, and runtimes. You only write code and configure your database/env variables. Best for fast developer productivity.',
          'SaaS (Software as a Service): A complete product delivered over a browser (Gmail, Slack, Zoom, Google Docs). Zero server maintenance—you simply manage user logins and your own files.',
        ],
        keyTerms: [
          { term: 'IaaS', meaning: 'Raw rented cloud computers, storage, and networks (e.g., AWS EC2, Azure VMs).' },
          { term: 'PaaS', meaning: 'Managed platform where you deploy code without touching the OS (e.g., App Engine, Elastic Beanstalk).' },
          { term: 'SaaS', meaning: 'Ready-to-use software over the internet (e.g., Gmail, Microsoft 365, Salesforce).' },
          { term: 'Runtime', meaning: 'The environment needed to execute code, such as Node.js, Java JVM, or Python.' },
        ],
        providerMap: {
          aws: 'EC2 / EBS (IaaS) · Elastic Beanstalk (PaaS)',
          azure: 'Azure VMs (IaaS) · App Service (PaaS)',
          gcp: 'Compute Engine (IaaS) · App Engine (PaaS)',
        },
        examTip: 'Remember: the customer is always responsible for data privacy, user passwords/IAM access, and client devices in every model—even SaaS.',
      },
      {
        id: 'u1-t3',
        title: 'Deployment models: Public, Private, Hybrid & Community',
        summary:
          'Deployment models describe who owns, isolates, and operates the underlying cloud hardware.',
        easyExplanation:
          'Service models answer "what software layer do I rent?" Deployment models answer "who else is sharing the building with me?" Public cloud shares hardware with everyone; Private cloud gives your company its own locked building; Hybrid builds a secure bridge connecting both; Community cloud is shared by a specific group with the same rules (like hospitals or universities).',
        analogy:
          'Housing analogy: Public Cloud = renting an apartment in a huge tower (cheap, shared utilities). Private Cloud = owning a gated standalone villa (full privacy, pricey). Hybrid Cloud = living in your private villa while booking hotel rooms for guests during festivals. Community Cloud = a gated campus shared strictly by doctors.',
        details: [
          'Public Cloud: Owned and operated by AWS, Azure, or GCP. Anyone can sign up; resources are shared securely across millions of customers. Fastest scaling and lowest starting cost.',
          'Private Cloud: Dedicated hardware exclusively for one organization (hosted inside its own building or rented bare metal). Maximum security and customization, highest cost.',
          'Hybrid Cloud: Links a Private Cloud and Public Cloud over an encrypted VPN or dedicated private fiber line. Keep secret records private while running traffic-heavy web apps on Public Cloud.',
          'Community Cloud: Shared infrastructure jointly governed by organizations with matching regulatory rules (e.g., banking consortium, government agencies, healthcare networks).',
        ],
        keyTerms: [
          { term: 'Single-Tenant', meaning: 'Hardware dedicated solely to one organization with zero outside neighbors.' },
          { term: 'Cloud Bursting', meaning: 'Running normal traffic privately and spilling sudden spikes into the Public Cloud.' },
          { term: 'VPN / Direct Link', meaning: 'Encrypted private tunnel connecting your office/private servers to a Public Cloud.' },
          { term: 'Data Residency', meaning: 'Legal rules requiring certain citizen or customer data to stay inside a specific country.' },
        ],
        examTip: 'For privacy-sensitive workloads that still need peak-traffic scalability, Hybrid Cloud is almost always the textbook exam answer.',
      },
      {
        id: 'u1-t4',
        title: 'Cloud infrastructure: data centers, servers, storage & networking',
        summary:
          'Regions contain isolated Availability Zones (physical data centers) linked by high-throughput, low-latency private fiber.',
        easyExplanation:
          'When people say "the cloud," it isn’t floating in the sky—it is massive windowless warehouse buildings (data centers) filled with thousands of stacked computers (servers), giant hard-drive arrays (storage), and ultra-fast fiber cables (networking). Providers group buildings into Regions around the world so users in India, Europe, or the US all get fast responses.',
        analogy:
          'Global bank branches: Each city is a Region. Inside that city, the bank opens 3 separate buildings (Availability Zones) with independent power generators. If one building loses electricity, customers automatically use the other two without noticing.',
        details: [
          'Regions & Availability Zones (AZs): A Region is a geographic area (e.g., Mumbai, Frankfurt, Virginia). Inside each region sit 2–3+ physically separated AZs connected by private fiber.',
          'Storage types: Block Storage (fast virtual SSD attached to one server for OS/databases), Object Storage (unlimited web-accessible bucket for images/videos/backups), File Storage (shared network folder mounted by many servers at once).',
          'Networking: VPC (your own private virtual network in the cloud), Public Subnet (faces the internet for web servers), Private Subnet (hidden indoors for databases), Load Balancer (splits incoming users evenly), and CDN (caches files near users worldwide).',
        ],
        keyTerms: [
          { term: 'Availability Zone', meaning: 'One or more isolated physical data centers with independent power and cooling.' },
          { term: 'VPC / VNet', meaning: 'Your isolated virtual private network inside a public cloud provider.' },
          { term: 'Object Storage', meaning: 'Scalable bucket storing files (photos, backups, PDFs) fetched over HTTP.' },
          { term: 'CDN', meaning: 'Content Delivery Network caching assets at edge servers close to users.' },
        ],
        providerMap: {
          aws: 'S3 (Object) · EBS (Block) · VPC (Network)',
          azure: 'Blob Storage · Managed Disks · VNet',
          gcp: 'Cloud Storage · Persistent Disk · VPC',
        },
        examTip: 'Multi-AZ protects against a single building outage; Multi-Region protects against city-wide disasters and reduces distance latency for global users.',
      },
      {
        id: 'u1-t5',
        title: 'Major providers (AWS, Azure, GCP) & security basics',
        summary:
          'All three hyperscalers share core architectural concepts under slightly different naming conventions and compliance certifications.',
        easyExplanation:
          'AWS, Azure, and GCP are like three rival supermarkets selling the same essentials (compute, storage, databases, AI) under different brand names. Once you learn one concept—like a virtual server or firewall—it translates cleanly across all three. Security works like airport security: prove who you are (IAM/MFA), pass the right gate (Firewall), seal the suitcase (Encryption), and keep logs for inspectors (Compliance).',
        analogy:
          'Hotel keycard (Least Privilege): You wouldn’t give a hotel guest a master key that opens every room. You give them a keycard that opens ONLY their own room number during their stay. IAM least-privilege policies work the exact same way.',
        details: [
          'AWS (Amazon Web Services): Largest market share, widest catalog of 200+ services, huge ecosystem.',
          'Microsoft Azure: Seamless tie-in with Windows Server, Active Directory, Microsoft 365, and enterprise IT.',
          'Google Cloud (GCP): World-class data analytics (BigQuery), AI/ML tooling, and the birthplace of Kubernetes.',
          'Security essentials: IAM least privilege (minimum access required), Multi-Factor Authentication (MFA), Encryption at rest (AES-256 on disks) and in transit (TLS/HTTPS over wires), and Security Groups (virtual firewalls blocking unused ports).',
          'Compliance standards: SOC 2 (security controls audit), ISO 27001 (info security standard), GDPR (EU data privacy), HIPAA (US healthcare records), PCI-DSS (credit card payments).',
        ],
        keyTerms: [
          { term: 'Authentication', meaning: 'Proving WHO you are (password + MFA code).' },
          { term: 'Authorization', meaning: 'Deciding WHAT you are allowed to touch (IAM policy rules).' },
          { term: 'Encryption at Rest', meaning: 'Scrambling stored files on disks so stolen drives are unreadable.' },
          { term: 'TLS / In Transit', meaning: 'Scrambling data moving across the internet (HTTPS padlock).' },
        ],
        examTip: 'Never mix up Authentication (identity proof) with Authorization (permissions granted) — exams love testing that exact distinction.',
      },
    ],
  },
  {
    id: 'unit-2',
    number: '02',
    title: 'Virtualization, Containers & Orchestration',
    shortTitle: 'Docker & K8s',
    hours: 12,
    outcomeCode: 'CO1',
    overview:
      'Master how hypervisors carve physical servers into isolated VMs, why Docker containers boot in milliseconds by sharing the host kernel, and how Kubernetes orchestrates resilient Pods, Deployments, and Services at scale.',
    useCase: 'Packaging apps in Docker images and scaling containers in Kubernetes.',
    useCaseSolution:
      'Package a Node.js or Python service with a multi-stage Dockerfile, push the versioned immutable image to Docker Hub or a private registry, then apply a Kubernetes Deployment with replica counts and a ClusterIP/LoadBalancer Service for zero-downtime rolling updates.',
    image: ASSETS.voidEnergy,
    imageAlt: 'Azure and violet cosmic energy rings converging in dark space',
    gojoNote: 'VMs isolate entire operating systems. Containers just isolate processes cleanly—zero wasted energy.',
    topics: [
      {
        id: 'u2-t1',
        title: 'Hypervisors (Type 1 & Type 2) and Virtual Machines',
        summary:
          'A hypervisor abstracts physical CPU, RAM, and storage so multiple independent guest operating systems can run safely on one host.',
        easyExplanation:
          'One powerful physical server used to run just one app, wasting 80% of its CPU and RAM. A hypervisor is smart referee software that slices that single big machine into multiple smaller "fake computers" called Virtual Machines (VMs). Each VM thinks it owns the whole hardware and can run Linux, Windows, or anything else side by side.',
        analogy:
          'Cake slicing vs renting rooms: Type 1 (Bare-Metal) builds apartments directly on the bare concrete foundation—super sturdy and fast for real cloud data centers. Type 2 (Hosted) sets up a tiny play tent inside your existing bedroom—easy for students testing on Windows/macOS laptops, slightly slower because the bedroom OS sits underneath.',
        details: [
          'Type 1 (Bare-Metal) Hypervisor: Installed directly onto the physical server hardware with no Windows/macOS in between. Used in production clouds because it delivers near-native speed (examples: VMware ESXi, KVM, Microsoft Hyper-V, AWS Nitro).',
          'Type 2 (Hosted) Hypervisor: Installed like a normal desktop app on top of your existing OS (examples: Oracle VirtualBox, VMware Workstation). Easy to install for coding labs and testing Linux inside Windows.',
          'Each VM includes a full Guest Operating System, drivers, and virtual BIOS — strong security isolation, heavier RAM/disk cost (gigabytes), and slower startup (30–60 seconds).',
        ],
        keyTerms: [
          { term: 'Hypervisor', meaning: 'Software layer that divides physical CPU/RAM/disk across multiple Virtual Machines.' },
          { term: 'Host OS', meaning: 'The main operating system already installed on your physical laptop/server.' },
          { term: 'Guest OS', meaning: 'The separate operating system running inside a Virtual Machine.' },
          { term: 'Bare-Metal', meaning: 'Software running straight on physical hardware with no host OS underneath.' },
        ],
        examTip: 'Memorize cleanly: Type 1 = directly on hardware (production clouds). Type 2 = on top of a host OS (student laptops).',
      },
      {
        id: 'u2-t2',
        title: 'Containers vs Virtual Machines',
        summary:
          'Containers use Linux kernel features (namespaces for isolation, cgroups for resource limits) to run lightweight isolated apps sharing one OS kernel.',
        easyExplanation:
          'Why spin up an entire 10 GB operating system just to run a tiny 20 MB web app? Containers skip copying the whole OS kernel. Every container shares the single host OS kernel safely while keeping its own app code, libraries, and isolated view of files and memory. That makes containers boot in under a second and lets one server run 10× more apps.',
        analogy:
          'Separate houses vs studio apartments: A VM is like building a whole standalone house (own plumbing, own roof, own electricity box) for every single person. A Container is a neat private studio apartment inside one building—every resident has their own locked door (namespaces) and utility meter (cgroups), sharing the building’s foundation (host OS kernel).',
        details: [
          'Virtual Machines virtualize hardware → strong OS-level isolation, gigabyte disk images, slower 30–60 second boot.',
          'Containers virtualize the OS → lightweight megabyte images, ~0.4-second startup, identical behavior from laptop to cloud.',
          'Linux kernel magic: Namespaces hide other processes/networks/files ("what you can see"). Control Groups / cgroups cap CPU and RAM usage ("how much you can consume").',
          'In real cloud systems, teams often combine both: run lightweight containers inside cloud VMs for maximum hardware isolation AND fast deploys.',
        ],
        keyTerms: [
          { term: 'Namespaces', meaning: 'Linux feature giving each container its own private view of processes, network, and files.' },
          { term: 'cgroups', meaning: 'Linux feature limiting how much CPU, RAM, and disk I/O one container may use.' },
          { term: 'Host Kernel', meaning: 'The single core OS engine shared cleanly by all containers on a server.' },
          { term: 'Portability', meaning: '"Works on my machine" becomes "works on every machine" because libs are bundled inside.' },
        ],
        examTip: 'Always pair both Linux pillars in answers: namespaces = isolation, cgroups = resource limits.',
      },
      {
        id: 'u2-t3',
        title: 'Docker Engine, Dockerfile, Images & Docker Hub',
        summary:
          'Docker standardizes building, shipping, and running containerized software identically across laptops, staging, and production.',
        easyExplanation:
          'Docker turns your app into a sealed, ready-to-run box. First you write a short recipe called a Dockerfile. Docker reads it and bakes a frozen snapshot called an Image. You upload that Image to Docker Hub (like GitHub, but for app boxes). Then ANY server on Earth can pull it and launch a live running copy called a Container in one command.',
        analogy:
          'Baking cake analogy: Dockerfile = the written recipe card. Docker Image = the frozen baked cake layer template sitting in the bakery freezer (read-only). Docker Hub = the delivery warehouse storing flavors. Container = the fresh plated cake served live to a customer!',
        details: [
          'Dockerfile: Plain text instructions telling Docker what base OS to start from (FROM), which folder to use (WORKDIR), what files to copy (COPY), what packages to install (RUN), port (EXPOSE), and start command (CMD).',
          'Docker Image vs Container: An Image is a read-only stacked template (immutable). A Container is a running live instance created from that Image with a thin writable layer on top.',
          'Docker Engine: The background engine (daemon + REST API + `docker` CLI) that builds, stores, networks, and executes containers.',
          'Docker Hub / Registry: Cloud library storing versioned tagged images (e.g., `nginx:1.27-alpine`, `myapi:v2.1`).',
        ],
        keyTerms: [
          { term: 'Dockerfile', meaning: 'Declarative text script used to build a Docker image step by step.' },
          { term: 'Image Layers', meaning: 'Cached read-only filesystem diffs stacked together to speed up rebuilds.' },
          { term: 'Docker Hub', meaning: 'Public/private cloud registry where Docker images are pushed and pulled.' },
          { term: 'Container Volume', meaning: 'Persistent storage attached outside a container so data survives restarts.' },
        ],
        codeSnippet: {
          label: 'Example Dockerfile (Node.js app)',
          code: `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]`,
        },
        examTip: 'Always copy package.json and run install BEFORE `COPY . .` so unchanged dependencies stay cached across fast code rebuilds.',
      },
      {
        id: 'u2-t4',
        title: 'Kubernetes basics: Pods, Deployments & Services',
        summary:
          'Kubernetes (K8s) automates scheduling, self-healing, rolling updates, and networking for fleets of containers across cluster nodes.',
        easyExplanation:
          'Running 1 Docker container on your laptop is easy. Running 500 containers across 20 cloud servers—making sure crashed ones restart automatically, updates happen with zero downtime, and traffic routes evenly—is chaos manually. Kubernetes is the autopilot captain that manages the whole fleet for you from a simple YAML file.',
        analogy:
          'Shipping port crane operator: Containers are cargo boxes. A Pod is the small wooden pallet holding 1 cargo box (plus optional helper). A Deployment is the boss declaring "Always keep 3 pallets active—if one breaks, build a new one immediately." A Service is the single front phone number so customers never care which pallet answered.',
        details: [
          'Pod: The smallest deployable unit in Kubernetes. Usually holds 1 main container (occasionally a helper sidecar) sharing the same IP address and disk volumes.',
          'Deployment: Tells Kubernetes your desired state (e.g., "run 4 copies of `web:v2`"). It automatically creates ReplicaSets to replace crashed Pods and handles smooth rolling updates or instant rollbacks.',
          'Service: Because Pods die and respawn with brand-new random IPs, a Service puts one permanent DNS name and virtual IP in front of them (`ClusterIP` for internal traffic, `NodePort`, or `LoadBalancer` for internet users).',
          'Managed K8s makes life effortless: Amazon EKS, Azure AKS, and Google GKE manage the control plane servers for you.',
        ],
        keyTerms: [
          { term: 'Pod', meaning: 'Smallest K8s building block wrapping container(s) that share network and storage.' },
          { term: 'Deployment', meaning: 'Controller keeping N healthy Pod replicas running with zero-downtime updates.' },
          { term: 'Service', meaning: 'Permanent virtual IP and DNS load balancer routing to changing Pod IPs.' },
          { term: 'Self-Healing', meaning: 'Automatic detection and replacement of crashed or unresponsive containers.' },
        ],
        codeSnippet: {
          label: 'Essential kubectl commands',
          code: `kubectl apply -f deployment.yaml
kubectl get pods -o wide
kubectl scale deployment web-api --replicas=5
kubectl expose deployment web-api --type=LoadBalancer --port=80`,
        },
        providerMap: {
          aws: 'Amazon EKS',
          azure: 'Azure Kubernetes Service (AKS)',
          gcp: 'Google Kubernetes Engine (GKE)',
        },
        examTip: 'Pods are temporary and get fresh IPs when recreated — Services exist specifically to give callers one reliable fixed address.',
      },
    ],
  },
  {
    id: 'unit-3',
    number: '03',
    title: 'DevOps Principles and Practices',
    shortTitle: 'DevOps & IaC',
    hours: 10,
    outcomeCode: 'CO2',
    overview:
      'Connect software development and operations into one fast, reliable delivery loop using CALMS culture, Git branching workflows, automated CI/CD pipelines, and declarative Infrastructure as Code.',
    useCase: 'Automating build/test pipelines and provisioning infra via code.',
    useCaseSolution:
      'Every pull request triggers a GitHub Actions workflow to lint, run unit tests, and build a Docker image, while Terraform plans and provisions the matching VPC, database, and compute resources deterministically from version-controlled HCL.',
    image: ASSETS.sixEyes,
    imageAlt: 'Close-up of radiant glowing electric-blue Six Eyes',
    gojoNote: 'Manual clicking creates bugs. Put your pipeline and infrastructure in Git so every deploy is repeatable.',
    topics: [
      {
        id: 'u3-t1',
        title: 'DevOps culture & CALMS principles',
        summary:
          'DevOps breaks the silo between developers chasing speed and ops engineers guarding stability.',
        easyExplanation:
          'Traditionally, developers wrote code and tossed it over a wall to operations engineers who ran the servers. If it crashed, they blamed each other. DevOps merges them into ONE team that builds, tests, ships, and watches software together—using automation and honest metrics instead of finger-pointing.',
        analogy:
          'Fine-dining kitchen: Chefs (Devs) don’t throw raw food over a brick wall to waiters (Ops) and ignore complaints. The whole kitchen shares the ticket board, tastes dishes together, automates prep work, tracks table speed, and shares recipes openly.',
        details: [
          'C — Culture: Shared responsibility, trust, and blameless post-mortems (fix the broken process, don’t punish the human).',
          'A — Automation: Replace repetitive manual builds, tests, and deployments with reliable scripts.',
          'L — Lean: Ship small frequent improvements instead of giant scary annual releases.',
          'M — Measurement: Track real DORA numbers (Deployment Frequency, Lead Time, Mean Time to Recovery / MTTR, Change Failure Rate).',
          'S — Sharing: Keep runbooks, dashboards, incidents, and lessons visible to the entire team.',
        ],
        keyTerms: [
          { term: 'Silo', meaning: 'Isolated team that only cares about its own task without communicating across groups.' },
          { term: 'MTTR', meaning: 'Mean Time To Recovery — how quickly your team restores service after an outage.' },
          { term: 'Blameless Post-Mortem', meaning: 'Incident review focused strictly on fixing system gaps rather than blaming individuals.' },
          { term: 'DORA Metrics', meaning: 'Four industry metrics proving how fast and reliably a DevOps team delivers software.' },
        ],
        examTip: 'Memorize every letter of CALMS — Culture, Automation, Lean, Measurement, Sharing — it appears constantly in short-answer exams.',
      },
      {
        id: 'u3-t2',
        title: '8-stage DevOps lifecycle',
        summary:
          'A continuous closed loop linking planning directly back to live monitoring insights.',
        easyExplanation:
          'Software is never "finished" once uploaded. The DevOps lifecycle is drawn as an infinity sign (∞) because user feedback and live monitoring data immediately flow right back into planning the next improvement—again and again, smoothly and safely.',
        analogy:
          'Formula 1 pit crew loop: Plan strategy → Build/tune car → Test laps → Release upgrades → Race live → Monitor engine telemetry → Feed that data right back into the next lap’s strategy!',
        details: [
          'Left Loop (Dev): 1. Plan (requirements, user stories, sprints) → 2. Code (Git branches, code reviews) → 3. Build (compile app, bundle Docker image) → 4. Test (automated unit, integration & security scans).',
          'Right Loop (Ops): 5. Release (tag version, store artifact) → 6. Deploy (ship to staging/prod) → 7. Operate (auto-scale, patch, backup) → 8. Monitor (logs, uptime, latency feeding right back into Plan).',
        ],
        keyTerms: [
          { term: 'CI (Continuous Integration)', meaning: 'Frequently merging code to Git with automatic Build + Test checks (Stages 2–4).' },
          { term: 'CD (Continuous Delivery)', meaning: 'Keeping every passing build packaged and ready to release on click (Stages 5–6).' },
          { term: 'Feedback Loop', meaning: 'Feeding real production metrics and bugs immediately back to developers.' },
          { term: 'Artifact', meaning: 'Compiled bundle, JAR, or Docker image ready to be deployed.' },
        ],
        examTip: 'CI = Code → Build → Test. CD = Release → Deploy. Monitoring closes the ∞ loop back into Plan.',
      },
      {
        id: 'u3-t3',
        title: 'CI/CD tools (Jenkins, GitLab CI, GitHub Actions) & Git workflows',
        summary:
          'Pipelines turn every commit into a verified artifact before anything touches production.',
        easyExplanation:
          'Whenever you push code to Git, a robot assistant (Jenkins, GitLab CI, or GitHub Actions) immediately wakes up, builds your app, runs every automated test, checks for bugs, and—only if everything passes green—safely updates your live cloud servers.',
        analogy:
          'Airport baggage & boarding gate: You don’t toss unscreened suitcases straight onto a flying plane. Every bag passes automated X-ray scanners (tests). Blue-Green deployment is like parking a shiny new jet next to the old one and switching passengers over only after safety checks pass!',
        details: [
          'Git workflows: Feature Branch + Pull Request (safe peer reviews), GitFlow (main/develop/release branches), and Trunk-Based Development (small rapid merges protected by feature flags).',
          'Jenkins: Classic self-hosted open-source automation server driven by a `Jenkinsfile` and huge plugin catalog.',
          'GitHub Actions & GitLab CI: Modern cloud-native YAML pipelines living right inside your code repo with built-in runners and secret vaults.',
          'Safe release patterns: Rolling Update (swap Pods a few at a time), Blue-Green (two identical environments, flip traffic instantly), Canary (route 5% of users first, then 100%).',
        ],
        keyTerms: [
          { term: 'Pull Request (PR)', meaning: 'Request to merge your feature branch into main after peer review and green CI checks.' },
          { term: 'Blue-Green Deploy', meaning: 'Running old and new versions in parallel and switching the router for zero-downtime release & instant rollback.' },
          { term: 'Canary Release', meaning: 'Releasing a new version to a small % of users first to catch errors early.' },
          { term: 'YAML Pipeline', meaning: 'Clean readable text file defining automated build, test, and deploy steps.' },
        ],
        codeSnippet: {
          label: 'Example GitHub Actions workflow (.github/workflows/ci.yml)',
          code: `name: Build and Test
on: [push]
jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm test
      - run: docker build -t myapp:latest .`,
        },
        examTip: 'Continuous Delivery pauses at a manual approval gate before prod; Continuous Deployment ships every passing build automatically.',
      },
      {
        id: 'u3-t4',
        title: 'Infrastructure as Code (IaC): Terraform & CloudFormation',
        summary:
          'Manage networks, clusters, IAM policies, and databases as version-controlled source code rather than console clicks.',
        easyExplanation:
          'Clicking 40 buttons in the AWS Console to build a staging server works once—until someone forgets a firewall rule in production and everything breaks. With IaC, you write down your servers, networks, and databases inside simple text files stored in Git. Run one command and the cloud builds an exact, bug-free copy every single time.',
        analogy:
          'Architect blueprint vs eyeballing bricks: You wouldn’t build a skyscraper by pointing vaguely and yelling instructions. You draw an exact blueprint (Terraform HCL / CloudFormation YAML). Want an identical skyscraper in another city? Just reuse the blueprint!',
        details: [
          'Declarative vs Imperative: Declarative IaC says WHAT end state you want ("I need 3 servers and 1 VPC"). The tool figures out HOW to create or update them safely.',
          'Terraform (HashiCorp): Works across AWS, Azure, GCP, and more using clean HCL code. Lifecycle: `terraform init` → `plan` (preview changes safely) → `apply` (build) → `destroy` (clean up). Keeps track via `terraform.tfstate`.',
          'AWS CloudFormation: AWS’s built-in JSON/YAML tool managing grouped resources as Stacks with automatic rollback if creation fails mid-way.',
          'Why teams love IaC: Prevents configuration drift (differences between staging and prod), allows PR peer review for infra changes, and tears down test environments to save money.',
        ],
        keyTerms: [
          { term: 'Configuration Drift', meaning: 'When staging and production silently become different due to manual console edits.' },
          { term: 'State File', meaning: 'JSON record (`terraform.tfstate`) mapping your code files to real cloud resource IDs.' },
          { term: 'Declarative IaC', meaning: 'Describing the desired final infrastructure state instead of step-by-step commands.' },
          { term: 'Stack', meaning: 'A single managed collection of related AWS resources created together by CloudFormation.' },
        ],
        codeSnippet: {
          label: 'Example Terraform HCL (AWS EC2 server)',
          code: `resource "aws_instance" "web" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "t3.micro"
  tags = {
    Name = "cloud-demo"
  }
}`,
        },
        providerMap: {
          aws: 'CloudFormation · CDK',
          azure: 'ARM Templates · Bicep',
          gcp: 'Cloud Deployment Manager · Config Connector',
        },
        examTip: 'Always run `terraform plan` before `apply` — it previews additions, updates, and accidental deletions safely without touching live cloud resources.',
      },
    ],
  },
  {
    id: 'unit-4',
    number: '04',
    title: 'Cloud Deployment, Automation & Monitoring',
    shortTitle: 'Deploy & Monitor',
    hours: 10,
    outcomeCode: 'CO4',
    overview:
      'Put systems live using CLI automation and web consoles, keep server fleets consistent with Ansible and Chef, observe system health with CloudWatch and Azure Monitor, and run event-driven serverless workloads.',
    useCase: 'Automating staging environments with alert thresholds & auto-scaling.',
    useCaseSolution:
      'Use Terraform + Ansible to spin up a staging environment via CLI, configure CloudWatch/Azure Monitor CPU and 5xx error alarms (e.g., > 75% CPU for 5 minutes), and tie alarms to Auto Scaling Groups so capacity scales up automatically and drops back down off-hours.',
    image: ASSETS.blindfoldReveal,
    imageAlt: 'Silver-haired sorcerer lowering a blindfold to reveal one luminous blue eye',
    gojoNote: 'Deploy cleanly, watch your metrics with Six Eyes precision, and let auto-scaling handle the midnight spikes.',
    topics: [
      {
        id: 'u4-t1',
        title: 'Deploying on cloud using CLI and web consoles',
        summary:
          'Web consoles excel at visual exploration; CLIs unlock scripting, repeatability, and CI/CD automation.',
        easyExplanation:
          'Cloud providers give you two steering wheels. The Web Console is a visual website full of buttons and charts—perfect when you’re learning or checking bills. The CLI (Command Line Interface) lets you control the entire cloud with crisp text commands you can save in scripts and plug straight into automated pipelines.',
        analogy:
          'ATM screen vs bank API: Clicking through the Web Console is like tapping ATM buttons one by one for each task. Running CLI scripts is like setting up automatic recurring transfers—fast, exact, and effortless for 100 repetitions.',
        details: [
          'Web Consoles (AWS Console, Azure Portal, GCP Console): Visual dashboards, graphs, guided wizards, ideal for exploring and troubleshooting.',
          'Cloud CLIs (`aws`, `az`, `gcloud`): Fast scriptable commands authenticated safely using IAM roles or short-lived OIDC tokens inside CI/CD.',
          'Good hygiene: Always double-check active region/project ID, attach cost-tracking tags (e.g., `env=staging`), and never hardcode static root keys in scripts.',
        ],
        keyTerms: [
          { term: 'CLI', meaning: 'Command Line Interface — typing exact repeatable text commands (`aws`, `az`, `gcloud`).' },
          { term: 'Resource Tagging', meaning: 'Adding labels like `env=staging` or `team=web` to track ownership and monthly bills.' },
          { term: 'OIDC Token', meaning: 'Short-lived temporary login credential so pipelines don’t need permanent secret passwords.' },
          { term: 'Region Context', meaning: 'Choosing the right geographic data center before deploying so resources stay fast and compliant.' },
        ],
        codeSnippet: {
          label: 'Quick CLI deploy examples',
          code: `# AWS: sync static site to S3 bucket
aws s3 sync ./dist s3://my-cloud-site --delete

# Azure: deploy web app quickly
az webapp up --name demo-api --runtime "NODE:20-lts"

# GCP: deploy container to Cloud Run
gcloud run deploy api --image gcr.io/proj/api:v1 --region asia-south1`,
        },
        examTip: 'Console = learn, inspect & view charts. CLI / SDK / IaC = script, automate & deploy reliably.',
      },
      {
        id: 'u4-t2',
        title: 'Configuration management: Ansible & Chef',
        summary:
          'While Terraform provisions infrastructure, Ansible and Chef configure OS packages, files, users, and services inside servers.',
        easyExplanation:
          'Terraform builds the empty house (servers, networks, disks). Configuration management tools like Ansible and Chef move inside those servers and install Nginx, Python, security patches, user accounts, and config files across 500 machines simultaneously—so every single server matches perfectly.',
        analogy:
          'School uniforms vs custom tailoring: Imagine updating Nginx on 200 servers manually by SSHing one by one. Ansible is shouting one clear checklist over a megaphone (SSH push, zero special agent needed). Chef puts a dedicated assistant inside every server who checks in regularly and updates its own checklist (pull model with agent).',
        details: [
          'Ansible: Agentless (connects over standard SSH/WinRM), push-based model, clean human-readable YAML Playbooks. Easiest for beginners and DevOps teams to adopt.',
          'Chef: Agent-based (installs Chef Client on every server), pull-based model where nodes check a central Chef Server, scripted using Ruby Recipes & Cookbooks.',
          'Idempotency (huge superpower!): Running the same Ansible playbook 10 times in a row checks current state first—if Nginx is already installed and running, it changes nothing and stays safe.',
        ],
        keyTerms: [
          { term: 'Agentless', meaning: 'No special background program needs to be pre-installed on target servers (Ansible uses SSH).' },
          { term: 'Playbook', meaning: 'Ansible YAML file listing desired packages, configs, and services on servers.' },
          { term: 'Cookbook / Recipe', meaning: 'Chef Ruby files defining how a node should configure itself.' },
          { term: 'Idempotency', meaning: 'Running the exact same automation twice always ends in the same clean desired state.' },
        ],
        codeSnippet: {
          label: 'Example Ansible Playbook (install & start Nginx)',
          code: `- name: Setup Web Servers
  hosts: webservers
  become: true
  tasks:
    - name: Install Nginx
      ansible.builtin.apt:
        name: nginx
        state: present`,
        },
        examTip: 'Classic exam comparison: Ansible = Push + Agentless + YAML. Chef = Pull + Agent-based + Ruby.',
      },
      {
        id: 'u4-t3',
        title: 'Cloud monitoring & logging: CloudWatch & Azure Monitor',
        summary:
          'Observability turns raw metrics, logs, and traces into proactive alerts and automated remediation.',
        easyExplanation:
          'You can’t fix a slow app if you’re flying blind. Cloud monitoring constantly checks your app’s pulse: numbers over time (Metrics like CPU%), detailed diary notes (Logs of errors), and journey maps (Traces across microservices). When a number crosses a danger line—say CPU hits 80%—it fires an alarm and automatically adds extra servers before users feel lag.',
        analogy:
          'Smart home thermostat + smoke detector: Metrics = room temperature reading (72°F). Logs = history log showing when the AC turned on. Alert + Auto-Scaling = when the room gets too hot, it pings your phone AND automatically turns on extra cooling fans!',
        details: [
          'Three pillars of observability: Metrics (time-series numbers like CPU%, RAM, HTTP 5xx errors), Logs (timestamped event text lines), and Traces (following one user request end-to-end across services).',
          'Amazon CloudWatch: Collects EC2/EKS/Lambda telemetry, stores Log Groups, builds dashboards, and connects Alarms to SNS alerts or Auto Scaling.',
          'Azure Monitor: Unified hub with Metrics Explorer, Log Analytics (KQL query language), Application Insights for code performance, and Action Groups.',
          'Google Cloud Operations (Monitoring + Logging) delivers the equivalent suite on GCP.',
        ],
        keyTerms: [
          { term: 'Metrics', meaning: 'Numeric measurements sampled over time (CPU %, latency ms, requests/sec).' },
          { term: 'Logs', meaning: 'Timestamped text records describing specific events, warnings, or errors.' },
          { term: 'Traces', meaning: 'End-to-end timeline showing which microservice slowed down a single request.' },
          { term: 'Alert Threshold', meaning: 'Danger boundary (e.g., CPU > 75% for 5 mins) that fires a notification or scaling policy.' },
        ],
        examTip: 'Good alerts track real user pain (high 5xx error rates or slow latency)—not brief harmless CPU blips.',
      },
      {
        id: 'u4-t4',
        title: 'Basics of serverless computing',
        summary:
          'Run event-driven functions or stateless containers with zero server management, auto-scaling from zero, and per-millisecond billing.',
        easyExplanation:
          'Serverless doesn’t mean there are literally no servers—it means YOU never touch, rent, patch, or keep servers awake. You simply upload one small function (like "resize uploaded photo"). When a photo arrives, the cloud instantly wakes up a tiny machine, runs your code in milliseconds, shuts it back down, and charges you fractions of a penny. Zero users = ₹0 / $0 idle bill.',
        analogy:
          'Taxi ride vs owning a car: Renting a VM is like owning a parked car—you keep paying insurance and parking even while sleeping. Serverless (FaaS) is hailing a ride for one exact 5-minute trip: instant arrival when needed, zero cost when you’re sitting at home!',
        details: [
          'FaaS (Function as a Service): Code executes only when triggered by an event—HTTP API call, file upload to S3/Blob, queue message, or scheduled timer (AWS Lambda, Azure Functions, GCP Cloud Functions).',
          'Huge benefits: Zero idle cost (scales right down to zero), automatic instant horizontal scaling, built-in fault tolerance, zero OS patching.',
          'Key trade-offs: Cold-start latency (short pause waking up the first time after idle), max execution duration caps (e.g., 15 min on Lambda), stateless design (save data in a DB/bucket, never on local RAM).',
        ],
        keyTerms: [
          { term: 'Event-Driven', meaning: 'Code sleeps until a trigger (API request, file upload, timer) wakes it up.' },
          { term: 'Cold Start', meaning: 'Brief extra delay (100ms–1s) when spinning up a fresh function container from zero.' },
          { term: 'Scale to Zero', meaning: 'Shutting down all instances when traffic stops so you pay nothing while idle.' },
          { term: 'Stateless', meaning: 'Functions remember nothing locally between runs—data lives in an external DB or bucket.' },
        ],
        providerMap: {
          aws: 'AWS Lambda · Fargate',
          azure: 'Azure Functions · Container Apps',
          gcp: 'Cloud Functions · Cloud Run',
        },
        examTip: 'Classic exam line: "Serverless still runs on physical servers—the cloud provider simply abstracts server management and scaling away from you."',
      },
    ],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Unit 1
  {
    id: 'q-u1-1',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'Which cloud service model gives you control over the guest OS and installed runtimes while the provider maintains physical hardware and hypervisors?',
    options: ['SaaS', 'PaaS', 'IaaS', 'Serverless FaaS'],
    correctIndex: 2,
    explanation: 'In Infrastructure as a Service (IaaS), such as AWS EC2 or Azure VMs, the provider manages hardware and virtualization while you manage the OS, middleware, and application.',
  },
  {
    id: 'q-u1-2',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Applied',
    question: 'A regulated bank must keep sensitive ledger data inside its own data center while bursting analytics jobs to AWS during month-end peaks. Which deployment model fits best?',
    options: ['Public Cloud', 'Private Cloud only', 'Hybrid Cloud', 'Community Cloud'],
    correctIndex: 2,
    explanation: 'Hybrid Cloud connects private infrastructure for strict compliance workloads with public cloud elasticity for peak demand.',
  },
  {
    id: 'q-u1-3',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'Which NIST cloud characteristic describes the ability to automatically acquire and release compute resources as demand fluctuates?',
    options: ['Measured service', 'Rapid elasticity', 'Broad network access', 'Resource pooling'],
    correctIndex: 1,
    explanation: 'Rapid elasticity allows workloads to scale out and back in swiftly—often appearing unlimited to the user.',
  },
  {
    id: 'q-u1-4',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Exam',
    question: 'Which trio correctly matches object storage offerings across AWS, Azure, and GCP?',
    options: [
      'EBS · Managed Disks · Persistent Disk',
      'S3 · Blob Storage · Cloud Storage',
      'RDS · SQL Database · Cloud SQL',
      'VPC · VNet · Cloud Router',
    ],
    correctIndex: 1,
    explanation: 'Amazon S3, Azure Blob Storage, and Google Cloud Storage are all durable HTTP-accessible object storage services.',
  },
  {
    id: 'q-u1-5',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Applied',
    question: 'Why do production cloud architectures deploy application servers across multiple Availability Zones (AZs) inside a region?',
    options: [
      'To eliminate the need for TLS encryption',
      'To survive a single physical data center outage with high availability',
      'To bypass IAM authorization rules',
      'To store object files without paying storage fees',
    ],
    correctIndex: 1,
    explanation: 'Each Availability Zone is an isolated physical data center facility; Multi-AZ deployment prevents a single facility failure from taking down your app.',
  },
  {
    id: 'q-u1-6',
    unitId: 'unit-1',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'Under the Shared Responsibility Model, which element always remains the customer’s responsibility across IaaS, PaaS, and SaaS?',
    options: ['Physical cooling and server racks', 'Hypervisor firmware patching', 'User data classification and access control', 'Subsea fiber maintenance'],
    correctIndex: 2,
    explanation: 'No matter the model, the customer always owns data governance, user identities, and who is permitted to access their data.',
  },
  // Unit 2
  {
    id: 'q-u2-1',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'How does a Type 1 (bare-metal) hypervisor differ from a Type 2 (hosted) hypervisor?',
    options: [
      'Type 1 runs directly on physical hardware; Type 2 runs atop a host OS',
      'Type 1 only supports Linux guests; Type 2 only supports Windows',
      'Type 2 is exclusively used in hyperscale data centers',
      'Type 1 cannot run more than one virtual machine',
    ],
    correctIndex: 0,
    explanation: 'Type 1 hypervisors (KVM, ESXi, Hyper-V) sit directly on hardware for near-native speed, while Type 2 hypervisors (VirtualBox) run inside a host desktop OS.',
  },
  {
    id: 'q-u2-2',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'Why do Docker containers typically start much faster and consume less RAM than full virtual machines?',
    options: [
      'Containers never use CPU resources',
      'Containers share the host OS kernel instead of booting a full guest OS each time',
      'Containers disable all process isolation',
      'Containers run directly inside the browser',
    ],
    correctIndex: 1,
    explanation: 'Containers leverage Linux kernel namespaces and cgroups to isolate processes atop the shared host kernel, skipping full guest OS boot overhead.',
  },
  {
    id: 'q-u2-3',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Applied',
    question: 'In a Dockerfile, why should you copy package.json and run `npm install` before copying the rest of your application source code?',
    options: [
      'Docker refuses to build otherwise',
      'To leverage layer caching so dependencies aren’t reinstalled on every small code edit',
      'To reduce container network latency',
      'To push images automatically to Docker Hub',
    ],
    correctIndex: 1,
    explanation: 'Docker caches unchanged build layers; keeping volatile source files near the end avoids invalidating the expensive dependency install layer.',
  },
  {
    id: 'q-u2-4',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Core',
    question: 'What is the smallest deployable scheduling unit in Kubernetes?',
    options: ['Cluster', 'Node', 'Pod', 'Ingress'],
    correctIndex: 2,
    explanation: 'A Pod wraps one or more tightly coupled containers that share a network namespace (IP) and mounted storage volumes.',
  },
  {
    id: 'q-u2-5',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Exam',
    question: 'Why do you place a Kubernetes Service in front of a Deployment’s Pods?',
    options: [
      'To build Docker images directly inside the cluster',
      'To expose a stable DNS name and virtual IP even as ephemeral Pods restart with new IPs',
      'To replace the container runtime engine',
      'To compile Terraform HCL files',
    ],
    correctIndex: 1,
    explanation: 'Pods are mortal and receive new IPs whenever recreated; a Service dynamically routes traffic to healthy Pods matching its label selector.',
  },
  {
    id: 'q-u2-6',
    unitId: 'unit-2',
    outcomeCode: 'CO1',
    difficulty: 'Applied',
    question: 'Which statement accurately contrasts a Docker Image with a Docker Container?',
    options: [
      'An Image is a mutable live process; a Container is a static zip archive',
      'An Image is an immutable layered template; a Container is a running instance of that image',
      'They are identical terms for a virtual machine disk',
      'Images can only exist on Docker Hub, never locally',
    ],
    correctIndex: 1,
    explanation: 'An Image defines the read-only filesystem layers and entrypoint metadata; launching it creates an isolated writable layer as a Container.',
  },
  // Unit 3
  {
    id: 'q-u3-1',
    unitId: 'unit-3',
    outcomeCode: 'CO2',
    difficulty: 'Core',
    question: 'In the DevOps CALMS framework, what does the letter "M" stand for?',
    options: ['Microservices', 'Measurement', 'Migration', 'Multi-cloud'],
    correctIndex: 1,
    explanation: 'CALMS stands for Culture, Automation, Lean, Measurement (metrics like DORA indicators), and Sharing.',
  },
  {
    id: 'q-u3-2',
    unitId: 'unit-3',
    outcomeCode: 'CO2',
    difficulty: 'Core',
    question: 'Which sequence accurately reflects the core DevOps lifecycle order?',
    options: [
      'Deploy → Plan → Code → Delete',
      'Plan → Code → Build → Test → Release → Deploy → Operate → Monitor',
      'Monitor → Test → Build → Plan → Release',
      'Build → Plan → Operate → Code',
    ],
    correctIndex: 1,
    explanation: 'The DevOps loop progresses continuously from Plan through Test, Release, Deploy, Operate, and Monitor—feeding insights directly back to Plan.',
  },
  {
    id: 'q-u3-3',
    unitId: 'unit-3',
    outcomeCode: 'CO4',
    difficulty: 'Applied',
    question: 'What distinguishes Continuous Delivery from Continuous Deployment?',
    options: [
      'Continuous Delivery skips automated testing',
      'Continuous Delivery keeps a manual approval gate before production; Continuous Deployment ships every passing build automatically',
      'Continuous Deployment only works with Jenkins',
      'Continuous Delivery forbids version control',
    ],
    correctIndex: 1,
    explanation: 'Both keep software continuously releasable, but Continuous Deployment automatically deploys passing changes straight into production without human click approval.',
  },
  {
    id: 'q-u3-4',
    unitId: 'unit-3',
    outcomeCode: 'CO3',
    difficulty: 'Exam',
    question: 'Which Infrastructure as Code (IaC) tool is cloud-agnostic and previews resource changes with a `plan` step before mutating state?',
    options: ['Terraform', 'CloudFormation', 'Ansible SSH', 'Docker Compose'],
    correctIndex: 0,
    explanation: 'Terraform manages multi-cloud infrastructure using HCL and a tracked state file; `terraform plan` displays an execution preview before `apply`.',
  },
  {
    id: 'q-u3-5',
    unitId: 'unit-3',
    outcomeCode: 'CO2',
    difficulty: 'Applied',
    question: 'In a Blue-Green deployment strategy, how do teams minimize risk during a major production release?',
    options: [
      'Delete the old servers before building the new version',
      'Run the new version on an identical parallel environment and switch router traffic after verification',
      'Edit source code directly inside live production containers',
      'Disable health checks during rollout',
    ],
    correctIndex: 1,
    explanation: 'Blue-Green keeps two production-equivalent environments so you can verify the new release and roll back instantaneously by flipping traffic back.',
  },
  {
    id: 'q-u3-6',
    unitId: 'unit-3',
    outcomeCode: 'CO3',
    difficulty: 'Core',
    question: 'What is the primary advantage of declarative IaC over manually clicking resources in a web console?',
    options: [
      'Zero cloud billing costs',
      'Repeatable, peer-reviewed environments that eliminate configuration drift',
      'Automatic encryption without key policies',
      'Removes the need for Git repositories',
    ],
    correctIndex: 1,
    explanation: 'Version-controlled declarative definitions allow teams to review changes in PRs and spin up identical staging and production environments every time.',
  },
  // Unit 4
  {
    id: 'q-u4-1',
    unitId: 'unit-4',
    outcomeCode: 'CO3',
    difficulty: 'Core',
    question: 'How does Ansible primarily differ from Chef in configuration management architecture?',
    options: [
      'Ansible is agentless (push over SSH with YAML); Chef uses node agents (pull model with Ruby)',
      'Ansible only works on Windows servers',
      'Chef cannot manage system packages',
      'Ansible requires a permanent daemon installed on every target host',
    ],
    correctIndex: 0,
    explanation: 'Ansible connects over SSH using YAML playbooks without installing agents on managed nodes, whereas Chef runs a client agent that pulls Ruby cookbooks.',
  },
  {
    id: 'q-u4-2',
    unitId: 'unit-4',
    outcomeCode: 'CO3',
    difficulty: 'Core',
    question: 'What does "idempotency" guarantee in Ansible playbooks and Terraform templates?',
    options: [
      'Running the automation twice produces the exact same desired state without breaking or duplicating resources',
      'Servers reboot automatically every 5 minutes',
      'Logs are deleted after every execution',
      'Passwords are stored in plaintext',
    ],
    correctIndex: 0,
    explanation: 'Idempotent operations converge to the target state safely whether executed once or ten times.',
  },
  {
    id: 'q-u4-3',
    unitId: 'unit-4',
    outcomeCode: 'CO4',
    difficulty: 'Applied',
    question: 'Your staging environment experiences sudden CPU spikes during load tests. Which CloudWatch capability triggers automatic horizontal scale-out?',
    options: ['CloudWatch Alarm linked to an Auto Scaling policy', 'S3 Glacier archiving', 'IAM password policy', 'DNS TTL expiration'],
    correctIndex: 0,
    explanation: 'A CloudWatch Alarm evaluates threshold breaches (e.g., CPU > 75% for 3 minutes) and fires an Auto Scaling policy to launch additional instances.',
  },
  {
    id: 'q-u4-4',
    unitId: 'unit-4',
    outcomeCode: 'CO3',
    difficulty: 'Core',
    question: 'Which three telemetry signals form the standard pillars of modern cloud observability?',
    options: ['YAML, JSON, and XML', 'Metrics, Logs, and Traces', 'Ports, Subnets, and VLANs', 'Images, Pods, and Tags'],
    correctIndex: 1,
    explanation: 'Metrics show numeric health over time, Logs record discrete events, and Traces track request flow across distributed services.',
  },
  {
    id: 'q-u4-5',
    unitId: 'unit-4',
    outcomeCode: 'CO3',
    difficulty: 'Applied',
    question: 'Which workload trait is a classic trade-off you must design around when adopting serverless FaaS (like AWS Lambda)?',
    options: [
      'Cold-start latency and execution timeout limits',
      'Mandatory manual OS kernel patching',
      'Inability to trigger from HTTP APIs',
      'Fixed monthly charges even at zero requests',
    ],
    correctIndex: 0,
    explanation: 'FaaS scales to zero and eliminates idle billing, but newly spun execution environments can introduce cold starts and maximum duration caps.',
  },
  {
    id: 'q-u4-6',
    unitId: 'unit-4',
    outcomeCode: 'CO4',
    difficulty: 'Exam',
    question: 'Why should CI/CD deployment pipelines rely on Cloud CLIs or IaC rather than manual web console clicks?',
    options: [
      'Web consoles cannot create virtual machines',
      'CLIs and IaC are scriptable, auditable, repeatable, and integrate natively with automated triggers',
      'CLIs bypass cloud provider regions',
      'Web consoles ignore all security groups',
    ],
    correctIndex: 1,
    explanation: 'Command-line tooling and IaC turn deployments into versioned, automated steps that run identically every time without human click mistakes.',
  },
];

export const STARTER_FLASHCARDS: StarterFlashcard[] = [
  { id: 'fc-1', unitId: 'unit-1', question: 'What are the 5 NIST essential characteristics of cloud computing?', answer: 'On-demand self-service, Broad network access, Resource pooling, Rapid elasticity, and Measured service.', hint: 'Think O-B-R-R-M.' },
  { id: 'fc-2', unitId: 'unit-1', question: 'Contrast IaaS, PaaS, and SaaS by what YOU manage.', answer: 'IaaS: OS, runtime, and app. PaaS: app code and data. SaaS: only user access and your business data.', hint: 'Higher model = less server work.' },
  { id: 'fc-3', unitId: 'unit-1', question: 'When should an enterprise choose Hybrid Cloud?', answer: 'When compliance demands private hosting for sensitive data, yet variable workloads need public cloud elasticity.', hint: 'Best of private + public.' },
  { id: 'fc-4', unitId: 'unit-1', question: 'Name the AWS, Azure, and GCP object storage equivalents.', answer: 'AWS S3, Azure Blob Storage, and Google Cloud Storage.', hint: 'Three cloud giants, same blob concept.' },
  { id: 'fc-5', unitId: 'unit-2', question: 'Difference between Type 1 and Type 2 hypervisors?', answer: 'Type 1 runs directly on bare metal hardware (ESXi, KVM); Type 2 runs as an app on a host OS (VirtualBox).', hint: 'Production vs laptop lab.' },
  { id: 'fc-6', unitId: 'unit-2', question: 'Which two Linux kernel features power containers?', answer: 'Namespaces (process/network isolation) and cgroups (CPU/memory resource limits).', hint: 'Visibility vs limits.' },
  { id: 'fc-7', unitId: 'unit-2', question: 'Docker Image vs Docker Container?', answer: 'An Image is an immutable read-only blueprint; a Container is a live running instance with a writable layer.', hint: 'Class vs Object.' },
  { id: 'fc-8', unitId: 'unit-2', question: 'Why does Kubernetes need Services in front of Pods?', answer: 'Pods are ephemeral and change IPs on restart; Services give clients a stable virtual IP and DNS endpoint.', hint: 'Permanent address for shifting Pods.' },
  { id: 'fc-9', unitId: 'unit-3', question: 'What does CALMS stand for in DevOps?', answer: 'Culture, Automation, Lean, Measurement, and Sharing.', hint: 'Five pillars of DevOps transformation.' },
  { id: 'fc-10', unitId: 'unit-3', question: 'List the 8 stages of the DevOps lifecycle.', answer: 'Plan, Code, Build, Test, Release, Deploy, Operate, and Monitor.', hint: 'Forms the infinite feedback loop.' },
  { id: 'fc-11', unitId: 'unit-3', question: 'Continuous Delivery vs Continuous Deployment?', answer: 'Delivery stops at a manual approval gate before production; Deployment pushes every passing build automatically.', hint: 'Click gate vs fully automated.' },
  { id: 'fc-12', unitId: 'unit-3', question: 'Terraform vs AWS CloudFormation?', answer: 'Terraform is cloud-agnostic HCL with tracked state files; CloudFormation is AWS-native JSON/YAML stacks with automatic rollback.', hint: 'Multi-cloud vs AWS-native.' },
  { id: 'fc-13', unitId: 'unit-4', question: 'Ansible vs Chef key architectural difference?', answer: 'Ansible is agentless push over SSH using YAML playbooks; Chef is agent-based pull using Ruby recipes.', hint: 'No agent vs client agent.' },
  { id: 'fc-14', unitId: 'unit-4', question: 'What does idempotency mean in automation?', answer: 'Applying the same script or playbook multiple times always converges to the identical desired state safely.', hint: 'Repeat with zero drift.' },
  { id: 'fc-15', unitId: 'unit-4', question: 'Name the 3 pillars of cloud observability.', answer: 'Metrics (numeric time-series), Logs (discrete event lines), and Traces (end-to-end request paths).', hint: 'M-L-T.' },
  { id: 'fc-16', unitId: 'unit-4', question: 'Main advantage and trade-off of Serverless (FaaS)?', answer: 'Advantage: zero idle billing & automatic scaling from zero. Trade-off: cold starts and execution time limits.', hint: 'Pay-per-ms vs startup pause.' },
];

export const CI_CD_STAGES = [
  { id: 'plan', name: 'Plan', desc: 'Break epics into sprint tasks, SLA goals, and threat models.', tool: 'Jira / Linear / GitHub Issues', duration: 'Sprint' },
  { id: 'code', name: 'Code', desc: 'Develop on short-lived feature branches with peer PR reviews.', tool: 'Git / VS Code', duration: 'Hours' },
  { id: 'build', name: 'Build', desc: 'Compile source, bundle assets, and build immutable Docker image.', tool: 'Docker / Vite / Maven', duration: '45s' },
  { id: 'test', name: 'Test', desc: 'Run unit, integration, lint, and container vulnerability scans.', tool: 'Jest / Trivy / GitHub Actions', duration: '1m 20s' },
  { id: 'release', name: 'Release', desc: 'Tag semantic version and sign artifact inside image registry.', tool: 'Docker Hub / ECR / GHCR', duration: '18s' },
  { id: 'deploy', name: 'Deploy', desc: 'Roll out declaratively via Terraform and Kubernetes manifests.', tool: 'Terraform / Helm / Argo CD', duration: '1m 05s' },
  { id: 'operate', name: 'Operate', desc: 'Manage auto-scaling rules, TLS rotation, and Ansible patching.', tool: 'K8s / Ansible / Auto Scaling', duration: '24/7' },
  { id: 'monitor', name: 'Monitor', desc: 'Track metrics, logs, and alerts that loop feedback back to Plan.', tool: 'CloudWatch / Azure Monitor', duration: 'Live' },
];

export const PIPELINE_SNIPPETS = {
  githubActions: `name: Cloud CI/CD Pipeline
on:
  push:
    branches: [ main ]
jobs:
  build-test-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run Unit Tests
        run: npm ci && npm test
      - name: Build & Push Docker Image
        run: |
          docker build -t ghcr.io/team/app:\${{ github.sha }} .
          docker push ghcr.io/team/app:\${{ github.sha }}
      - name: Rollout to Kubernetes
        run: kubectl set image deploy/web web=ghcr.io/team/app:\${{ github.sha }}`,
  terraform: `resource "aws_instance" "app_server" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "t3.micro"

  tags = {
    Name        = "staging-api"
    Environment = "staging"
    ManagedBy   = "terraform"
  }
}

resource "aws_cloudwatch_metric_alarm" "high_cpu" {
  alarm_name          = "staging-high-cpu"
  comparison_operator = "GreaterThanThreshold"
  threshold           = 75
  period              = 60
  evaluation_periods  = 3
}`,
};
