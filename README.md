<h1 align="center">🏏 CricPop — AI-Powered Cricket Reel Generator</h1><p align="center"><strong>From cricket match footage to personalized highlights using computer vision and natural-language prompts.</strong></p>
<p align="center">Final Year Project · BS Computer Science · FAST-NUCES</p><p align="center">
  <img alt="Python" src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img alt="YOLOv8" src="https://img.shields.io/badge/YOLOv8-111F68?style=for-the-badge" />
  <img alt="OpenCV" src="https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white" />
  <img alt="Gemini" src="https://img.shields.io/badge/Gemini-4285F4?style=for-the-badge" />
  <img alt="PyQt6" src="https://img.shields.io/badge/PyQt6-41CD52?style=for-the-badge&logo=qt&logoColor=white" />
</p>
<p align="center">
  <a href="#overview">Overview</a> · <a href="#key-features">Features</a> · <a href="#system-workflow">Workflow</a> · <a href="#technology-stack">Tech Stack</a> · <a href="#getting-started">Setup</a> · <a href="#software-quality">Testing</a>
</p>Overview
CricPop is an AI-powered cricket highlight generation project developed as a final-year project at FAST-NUCES. It combines computer vision, optical character recognition (OCR), natural-language processing through an LLM integration, and a desktop interface to help users identify and select relevant moments from cricket footage.

Instead of manually searching an entire match for interesting moments, users can express the type of highlight they want in natural language. The project explores how scoreboard information and user intent can support automated reel generation.
The problem
Manual sports video editing can require extensive review of long recordings. CricPop addresses this challenge by combining visual scoreboard understanding with prompt-driven event selection, reducing the need to search footage entirely by hand.
Key features
Feature	Purpose
Cricket footage input	Provide match video for analysis.
Custom scoreboard detection	Locate scoreboard regions using a trained YOLOv8 model.
Optical character recognition	Extract visible scoreboard text using EasyOCR.
Natural-language prompts	Express desired players or match events in plain language.
AI-assisted prompt interpretation	Use Gemini to support structured interpretation of user requests.
Event selection and reel generation	Connect relevant match information with requested highlights.
Desktop application	Provide a Python-based graphical interface using PyQt6.


Engineering highlights
- Annotated 1,000+ scoreboard images using CVAT and Roboflow as part of the model development workflow.
- Trained a custom YOLOv8 scoreboard detection model.
- Combined object detection, OCR, video processing and LLM integration in a single application workflow.
- Developed a companion software verification project to test prompt validation, response parsing and application logic.
System workflow
The following diagram describes the project at a conceptual level rather than a verified module-by-module dependency graph.
```mermaid
flowchart TD
    A[Cricket match footage] --> B[Video processing]
    B --> C[YOLOv8 scoreboard detection]
    C --> D[EasyOCR text extraction]
    D --> E[Match information]
    F[User natural-language prompt] --> G[Gemini prompt interpretation]
    E --> H[Event selection]
    G --> H
    H --> I[Highlight reel generation]
    I --> J[PyQt6 application]
```
How the pipeline works
1. Video processing: Match footage provides the visual input for scoreboard analysis.
2. Object detection: The custom YOLOv8 model identifies scoreboard regions.
3. Text recognition: EasyOCR extracts text from relevant visual regions, supported by OpenCV image processing.
4. Prompt processing: A natural-language request describes the desired highlights. Gemini assists with interpreting the request.
5. Event selection: Extracted match information and interpreted user intent support the selection of relevant video moments.
6. Reel generation: Selected moments form the requested highlight output within the application workflow.
Technology stack
Area	Technology
Programming	Python
Object detection	YOLOv8
Computer vision	OpenCV
OCR	EasyOCR
Generative AI	Google Gemini
Desktop UI	PyQt6
Data annotation	CVAT, Roboflow
Companion testing	pytest, Cosmic Ray, Python AST, coverage.py
Companion application data services	Supabase


Supabase and the testing technologies are documented in the separate companion repository linked below. Their exact configuration in this FYP snapshot may differ.
Repository layout
The current FYP repository contains the application in the following nested directory:
Cricpop_FYP_Project/
└── Downloads/
    └── cricpop_1-20260215T172314Z-1-001/
        └── cricpop_1/
The application directory contains the project snapshot. Consult its local files for the exact entry point, dependency list, model artifacts and configuration requirements.
Getting started
1. Clone the repository
git clone https://github.com/Basit-Arshad/Cricpop_FYP_Project.git
cd Cricpop_FYP_Project/Downloads/cricpop_1-20260215T172314Z-1-001/cricpop_1
2. Create a virtual environment
python -m venv .venv
Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
Linux/macOS:
source .venv/bin/activate
3. Inspect and install dependencies
Check the application directory for its dependency manifest. If requirements.txt is present, use:
python -m pip install -r requirements.txt
The project uses the technologies listed above, but the exact package versions for this FYP snapshot should be confirmed before installing or publishing a pinned dependency list.
4. Configure the application
Before running the project, confirm that you have:
- The trained scoreboard detection weights required by the application.
- Compatible cricket footage that you are authorized to process.
- A Gemini API credential if required by the configured prompt-processing workflow.
- Any database or authentication configuration required by your local application version.
Keep private credentials outside version control. Use environment variables or the configuration mechanism actually supported by the application. Never commit API keys or database secrets.
5. Launch the desktop application
Inspect the application's Python files to identify its startup script. The related mutation-testing repository includes an app.py module, but the startup command for this exact FYP snapshot still needs verification.
Example use cases
Illustrative natural-language requests:
- "Create a reel of boundaries hit by Babar Azam."
- "Show wicket highlights from the match."
- "Create a short reel of sixes from the innings."
These examples illustrate the intended workflow; the exact supported player names, event categories and prompt formats depend on the application and available footage.
Software quality
A separate companion project explores automated verification of CricPop's application logic, including prompt validation, Gemini response parsing, reel-generation mapping and session expiry.

Companion repository: CricPop Mutation Testing
Reported metric	Result
Passing pytest tests	32
Statement coverage	86.17%
Branch coverage	90.38%
Focused mutants killed	23 / 26
Focused raw mutation score	88.46%
Focused adjusted mutation score	95.83%
Cosmic Ray raw mutation score	64.93%


These are software testing results reported by the companion repository, not object detection accuracy or reel-generation performance. The adjusted score excludes estimated equivalent mutants. The focused and broader mutation runs use different scopes and should not be treated as directly comparable.
Limitations
- Scoreboard layouts, broadcast graphics, resolution, motion blur and occlusion can affect detection and OCR quality.
- Natural-language interpretation and highlight selection depend on the available visual evidence and supported event categories.
- External AI services may require credentials, internet access and usage quotas.
- No independently verified model accuracy, processing speed or end-to-end highlight accuracy benchmark is reported here.
Future enhancements
The following are proposed improvements, not claims of implemented features:
- Expand training data to cover additional broadcast scoreboard formats.
- Evaluate detection precision, recall and mAP on a held-out dataset.
- Benchmark OCR accuracy and end-to-end event selection quality.
- Optimize video processing and inference performance.
- Add reproducible installation instructions, model download information and a demonstration video.
- Expand automated testing and continuous integration.
Project status and credits
CricPop is an academic final-year project developed at FAST-NUCES. Muhammad Basit is a contributor to the project. Credit other project contributors and supervisors where applicable.

This repository is intended to showcase the project's engineering work. Review the applicable rights for source footage, training data, model assets and third-party components before redistribution. No license is asserted here.
Connect
<p>
  <a href="https://github.com/Basit-Arshad">GitHub</a> ·
  <a href="https://muhammad-basit-portfolio.vercel.app/">Portfolio</a> ·
  <a href="https://www.linkedin.com/in/muhammad-basit1/">LinkedIn</a> ·
  <a href="mailto:basitarshad97@gmail.com">Email</a>
</p><p align="center"><strong>CricPop — exploring intelligent sports video automation through computer vision and generative AI.</strong></p>
