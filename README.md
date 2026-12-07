# Interpretable Machine Learning for Child Stunting Assessment

[![Live Dashboard](https://img.shields.io/badge/Dashboard-GitHub%20Pages-0F766E)](https://haerulyudaaditiya.github.io/Stunting-Detection-ML-Spatial-Analysis/)
[![ICDEES 2026](https://img.shields.io/badge/ICDEES%202026-Best%20Paper%20Award%20(In%20Press)-09090B)](CITATION.cff)
[![DOI](https://img.shields.io/badge/DOI-10.5281%2Fzenodo.24929850-blue)](https://doi.org/10.5281/zenodo.24929850)
[![Python](https://img.shields.io/badge/Python-3.12%2B-3776AB?logo=python&logoColor=white)](requirements.txt)
[![React + Vite](https://img.shields.io/badge/Dashboard-React%20%2B%20Vite%20%2B%20TS-0F766E)](web/package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

![Interactive dashboard overview](docs/screenshot-overview.png)

**[Try the live dashboard](https://haerulyudaaditiya.github.io/Stunting-Detection-ML-Spatial-Analysis/)** - explore provincial clustering, classification, and HAZ/WAZ regression in your browser, no install needed.

Research code, verified model artifacts, and an interactive browser-based research instrument for our **ICDEES 2026 Best Paper Award** study (*Interpretable Machine Learning for Child Stunting Assessment*, 2026 International Conference on Data Engineering and Enterprise System, IEEE). The study integrates three independent analytical tasks: provincial nutritional clustering across 34 Indonesian provinces, four-class anthropometric classification, and continuous HAZ/WAZ Z-score estimation with SHAP interpretability.

> **Paper Reproducibility (`v1.0-icdees2026`)**: The exact repository snapshot cited in the ICDEES 2026 manuscript is preserved at Git tag `v1.0-icdees2026` (`git checkout v1.0-icdees2026`). Subsequent commits modernize the interactive dashboard in `web/` while keeping all six research notebooks, `dataset/`, `results/`, and verification scripts intact.

---

## Research Summary & Verified Results

| Task | Dataset & Cohort | Selected Model / Algorithm | Verified Performance |
|---|---|---|---|
| **Regional Clustering** | 34 historical provinces / 514 districts (2018–2020) | **Hierarchical** (`k = 2`) | Silhouette `0.3852` · DBI `0.9358` · CHI `17.20` |
| **Stunting Classification** | 100,000 synthetic records (0–24 mo) | **Random Forest** (4 classes) | `99.98%` primary CV · `92.27%` Jeneponto 0–23 mo (`n = 9,755`) · `78.53%` age 24 mo (`n = 666`) |
| **HAZ / WAZ Regression** | 100,000 synthetic records (WHO corrected) | **Random Forest** (HAZ & WAZ) | `R² 1.0000` CV · Jeneponto 0–23 mo: HAZ `R² 0.9814` (`n = 9,760`), WAZ `R² 0.9997` (`n = 9,758`) |

### Research Scope & Limitations
- **Frozen Random Forest External Validation**: Jeneponto 2024 external evaluation was performed exclusively on the frozen Random Forest models (`results/regression_corrected/model_freeze_manifest.json`); other selectable models in the dashboard report synthetic five-fold CV metrics only.
- **Clinical Non-Diagnosis**: HAZ/WAZ regression approximates WHO reference calculations from anthropometric inputs and does not establish a clinical diagnosis or predict future growth. Classification probabilities are uncalibrated model outputs.
- **Exploratory Regional Groups**: Provincial clustering summarizes unweighted available-case district indicators across 34 historical provinces. The modern dashboard (`web/`) renders all **34 of 34** provinces locally using simplified GeoJSON (`web/public/indonesia-34.json`, zero external map tiles); the legacy `docs/` bundle covers 31 of 34 provinces.


## Dashboard Preview

<img src="docs/screenshot-regional-map.png" width="700" alt="Regional clustering map of 34 Indonesian provinces">

<img src="docs/screenshot-classification.png" width="700" alt="Live anthropometric classification with child inputs and prediction output">

<img src="docs/screenshot-haz-waz.png" width="700" alt="HAZ and WAZ estimation with WHO reference rulers">

---

## Repository Layout

```text
.
├── web/                          # Modern React + Vite + TypeScript + Tailwind v4 dashboard
├── analysis/revision/            # Audit scripts, external validation, and dashboard exporter
├── dataset/                      # Research datasets, WHO reference tables, and GeoJSON
├── docs/                         # Verified browser model exports (models/paper_final/) & manifest
├── results/                      # Saved models, CV metrics, SHAP outputs, and figures
├── tests/                        # Python (unittest) & Node predictor test suites
├── .github/workflows/            # CI verification & GitHub Pages deployment
├── Stunting_*.ipynb              # Six paper & revision notebooks (filenames preserved)
├── CITATION.cff                  # GitHub citation metadata (ICDEES 2026, In Press)
├── LICENSE                       # MIT License
└── requirements.txt              # Python analysis dependencies
```

## Notebooks

| Notebook | Purpose |
|---|---|
| `Stunting_Classification_Analysis.ipynb` | Five-model classification experiment |
| `Stunting_Clustering_Analysis.ipynb` | Original clustering analysis |
| `Stunting_Regression_Analysis.ipynb` | Original regression analysis with earlier target calculations |
| `Stunting_Clustering_Analysis_Revised.ipynb` | Revised clustering with corrected indicators and provincial aggregation |
| `Stunting_Regression_Analysis_Revised.ipynb` | Revised regression with corrected WHO targets and six models |
| `Stunting_SHAP_Analysis_Revised.ipynb` | Classification SHAP analysis; final regression SHAP is in the revised regression notebook |

> Rerunning notebooks can train models and overwrite saved artifacts in `results/`.

---

## Running the Modern Dashboard (`web/`)

The dashboard runs **100% client-side** in the browser using the verified `StuntingPredictor` inference engine (`docs/predictor.js`) and exported JSON trees (`docs/models/paper_final/`), with zero backend required.

```sh
cd web
npm install
npm run dev
```

To build for production and preview locally:

```sh
cd web
npm run typecheck
npm run build
npm run preview
```

Legacy static server (original `docs/` bundle):

```sh
python -m http.server 8000 --directory docs
```

---

## Verification & Checks

Install Python dependencies:

```sh
python -m pip install -r requirements.txt
```

Run the test and verification suite from the repository root:

```sh
python -m unittest discover -s tests -v
python -m analysis.revision.dashboard_export verify
node --test tests/test_predictor.js
node analysis/revision/validate_browser.js
python analysis/revision/verify_dashboard.py --dir web/dist
```

---

## Acknowledgment

This work was supported by a grant from the Ministry of Higher Education, Science, and Technology of the Republic of Indonesia under the Applied Research program (Grant No. 283/C3/DT.05.00/PL-BARU/2026).

---

## Citation

This work received the **Best Paper Award** at the **2026 International Conference on Data Engineering and Enterprise System (ICDEES)** (IEEE Conference, BINUS University, October 28-29, 2026; In Press, awaiting IEEE Xplore publication). See [CITATION.cff](CITATION.cff) or use:

```bibtex
@inproceedings{aditiya2026interpretable,
  author    = {Aditiya, Haerul Yuda and Komarudin, Oman and Rohana, Tatang and Dewi, Sinta Maria and Listio, Syntia Widyayuningtias Putri and Khusaeri, Ahmad and Zonyfar, Candra},
  title     = {Interpretable Machine Learning for Child Stunting Assessment},
  booktitle = {Proceedings of the 2026 International Conference on Data Engineering and Enterprise System (ICDEES)},
  year      = {2026},
  note      = {Best Paper Award, In Press}
}
```
