
import { useState } from "react";
import axios from "axios";
import diseaseInfo from "./data/diseaseInfo";
import "./App.css";

function App() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (event) => {
    const selectedImage = event.target.files[0];

    if (!selectedImage) return;

    if (!selectedImage.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (selectedImage.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(selectedImage);
    setPreview(URL.createObjectURL(selectedImage));
    setResult(null);
    setError("");
  };

  const handlePredict = async () => {
    if (!image) {
      setError("Please upload a tomato leaf image first.");
      return;
    }

    const formData = new FormData();
    formData.append("image", image);

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await axios.post(
        "https://leaflens-03dc.onrender.com/predict",
        formData
      );

      setResult(response.data);

    } catch (err) {
      setError(
        err.response?.data?.error ||
        "Unable to analyze image. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetImage = () => {
    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setImage(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  const primaryDisease = result
    ? diseaseInfo[result.predicted_disease]
    : null;

  const topPredictions = result?.top_predictions || [];
  const visualImpact = result?.visual_impact;

  const severityColors = {
    Low: "#26965B",
    Moderate: "#D97706",
    High: "#DC4545"
  };

  const severityColor =
    severityColors[visualImpact?.label] || "#64748B";

  return (
    <div className="app">

      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>LeafLens</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#scanner">Disease Scanner</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <a href="#scanner" className="nav-button">
          Try LeafLens ↗
        </a>
      </nav>

      <main>

        {/* HERO */}

        <section className="hero" id="home">
          <div className="hero-content">

            <div className="eyebrow">
              <span className="status-dot"></span>
              AI-POWERED PLANT HEALTH ANALYSIS
            </div>

            <h1>
              A healthier harvest
              <br />
              starts with <span>one leaf.</span>
            </h1>

            <p>
              Detect tomato leaf diseases with AI.
              Upload a leaf image and get an instant
              prediction powered by machine learning.
            </p>

            <a href="#scanner" className="hero-button">
              Analyze a leaf <span>→</span>
            </a>

            <div className="hero-note">
              <span>✦</span>
              Intelligent image-based disease classification
            </div>

          </div>

          <div className="hero-visual">
            <div className="visual-circle">
              <div className="leaf-symbol">🌿</div>

              <div className="floating-tag">
                <span className="status-dot"></span>
                AI ready to analyze
              </div>
            </div>
          </div>
        </section>

        {/* SCANNER */}

        <section className="scanner-section" id="scanner">

          <div className="section-heading">
            <span className="section-label">
              THE LEAFLENS SCANNER
            </span>

            <h2>Let's examine your leaf.</h2>

            <p>
              Upload a clear tomato leaf photograph to get started.
            </p>
          </div>

          <div className="scanner-card">

            <div className="upload-area">

              {!preview ? (
                <>
                  <div className="upload-icon">↑</div>

                  <h3>Upload your leaf image</h3>

                  <p>
                    Choose a clear image of a tomato leaf.
                  </p>

                  <label className="upload-button">
                    Browse image

                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>

                  <span className="file-note">
                    JPG, PNG, JPEG · Maximum 10 MB
                  </span>
                </>
              ) : (
                <div className="preview-container">

                  <img
                    src={preview}
                    alt="Selected tomato leaf"
                  />

                  <div className="preview-info">
                    <span className="status-dot"></span>
                    Image ready for analysis
                  </div>

                  <button
                    className="remove-button"
                    onClick={resetImage}
                  >
                    Remove image
                  </button>

                </div>
              )}

            </div>

            {error && (
              <p className="error">{error}</p>
            )}

            <button
              className="analyze-button"
              onClick={handlePredict}
              disabled={loading || !image}
            >
              {loading
                ? "Analyzing your leaf..."
                : "✦ Analyze leaf"}
            </button>

            {loading && (
              <p className="loading-note">
                Our AI model is examining your image. Please wait.
              </p>
            )}

            {/* PLANT HEALTH REPORT */}

            {result && (
              <div className="result-report">

                <div
                  className="report-header"
                  style={{
                    "--disease-color":
                      primaryDisease?.color || "#398452",
                    "--disease-light":
                      primaryDisease?.lightColor || "#E5F5EA"
                  }}
                >

                  <div>
                    <span className="section-label">
                      PLANT HEALTH REPORT
                    </span>

                    <h2>
                      {primaryDisease?.name ||
                        result.predicted_disease}
                    </h2>
                  </div>

                  <span className="risk-badge">
                    {primaryDisease?.risk || "Review result"}
                  </span>

                </div>

                {/* MODEL CONFIDENCE */}

                <div className="report-confidence">

                  <div className="confidence-row">
                    <span>Model confidence</span>
                    <strong>{result.confidence}%</strong>
                  </div>

                  <div className="confidence-track">
                    <div
                      className="confidence-fill"
                      style={{
                        width: `${result.confidence}%`,
                        background:
                          primaryDisease?.color || "#398452"
                      }}
                    ></div>
                  </div>

                </div>

                {/* VISUAL IMPACT */}

                <div className="visual-impact-card">

                  <div className="visual-impact-heading">
                    <div>
                      <span className="section-label">
                        IMAGE-BASED ESTIMATE
                      </span>

                      <h3>Visible leaf impact</h3>
                    </div>

                    {visualImpact?.available && (
                      <span
                        className="severity-badge"
                        style={{
                          color: severityColor,
                          background: `${severityColor}18`
                        }}
                      >
                        {visualImpact.label}
                      </span>
                    )}

                  </div>

                  {visualImpact?.available ? (
                    <>
                      <div className="impact-number">
                        {visualImpact.affected_area_percent}%
                      </div>

                      <div className="confidence-track">
                        <div
                          className="confidence-fill"
                          style={{
                            width: `${visualImpact.affected_area_percent}%`,
                            background: severityColor
                          }}
                        ></div>
                      </div>

                      <p>{visualImpact.description}</p>
                    </>
                  ) : (
                    <p>
                      {visualImpact?.message ||
                        "Visual impact estimate is unavailable."}
                    </p>
                  )}

                  <p className="impact-disclaimer">
                    This is an experimental colour-based estimate
                    of potentially discoloured pixels. It is not
                    a validated measurement of disease severity
                    or percentage of infected leaf tissue.
                  </p>

                </div>

                {/* DISEASE OVERVIEW */}

                <div className="report-section">
                  <h3>Disease overview</h3>

                  <p>
                    {primaryDisease?.overview ||
                      "Detailed information is not available for this class."}
                  </p>
                </div>

                {/* SYMPTOMS */}

                <div className="report-section">
                  <h3>Common symptoms</h3>

                  <ul>
                    {(primaryDisease?.symptoms || []).map(
                      (symptom, index) => (
                        <li key={index}>{symptom}</li>
                      )
                    )}
                  </ul>
                </div>

                {/* ACTIONS */}

                <div className="report-section">
                  <h3>What to do</h3>

                  <ul>
                    {(primaryDisease?.actions || []).map(
                      (action, index) => (
                        <li key={index}>{action}</li>
                      )
                    )}
                  </ul>
                </div>

                {/* PREVENTION */}

                <div className="report-section">
                  <h3>Prevention</h3>

                  <ul>
                    {(primaryDisease?.prevention || []).map(
                      (item, index) => (
                        <li key={index}>{item}</li>
                      )
                    )}
                  </ul>
                </div>

                {/* TOP 3 PREDICTIONS */}

                <div className="report-section top-predictions">
                  <h3>Top 3 model predictions</h3>

                  {topPredictions.map((prediction, index) => {

                    const info =
                      diseaseInfo[prediction.disease];

                    return (
                      <div
                        className="prediction-item"
                        key={prediction.disease}
                      >

                        <div className="prediction-info">
                          <span>
                            {index + 1}.{" "}
                            {info?.name || prediction.disease}
                          </span>

                          <strong>
                            {prediction.confidence}%
                          </strong>
                        </div>

                        <div className="confidence-track">
                          <div
                            className="confidence-fill"
                            style={{
                              width: `${prediction.confidence}%`,
                              background:
                                info?.color || "#398452"
                            }}
                          ></div>
                        </div>

                      </div>
                    );
                  })}

                </div>

                {/* DISCLAIMER */}

                <div className="report-disclaimer">
                  <strong>Important:</strong> LeafLens provides
                  an AI-generated image classification and an
                  experimental colour-based visual estimate.
                  Neither is a confirmed agricultural diagnosis
                  or validated disease-severity measurement.
                  Lighting, background and image quality can
                  affect the visual estimate. Consult a qualified
                  local agricultural expert before treatment
                  decisions.
                </div>

              </div>
            )}

          </div>
        </section>

        {/* HOW IT WORKS */}

        <section
          className="how-section"
          id="how-it-works"
        >

          <span className="section-label">
            SIMPLE. SMART. INTELLIGENT.
          </span>

          <h2>How LeafLens works</h2>

          <div className="steps-grid">

            <div className="step-card">
              <span>01</span>
              <h3>Upload</h3>
              <p>
                Choose a clear photograph of a tomato leaf.
              </p>
            </div>

            <div className="step-card">
              <span>02</span>
              <h3>Analyze</h3>
              <p>
                Our trained AI model examines the leaf image.
              </p>
            </div>

            <div className="step-card">
              <span>03</span>
              <h3>Discover</h3>
              <p>
                Explore the prediction and plant health guidance.
              </p>
            </div>

          </div>
        </section>

      </main>

      {/* FOOTER */}

      <footer className="footer">

        <div className="brand">
          <span className="brand-icon">✳</span>
          <span>LeafLens</span>
        </div>

        <p>Making plant health analysis smarter with AI.</p>

        <span>
          © 2026 LeafLens. Built with AI & curiosity.
        </span>

      </footer>

    </div>
  );
}

export default App;
