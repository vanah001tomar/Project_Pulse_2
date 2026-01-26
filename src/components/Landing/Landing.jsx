import React from 'react'
import './Landing.css'

function Landing({ onSignIn }) {
  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-brand">
          <div className="brand-mark">PP</div>
          <span>Project Pulse</span>
        </div>
        <nav className="landing-nav">
          <button type="button" className="nav-link">
            Strategy
          </button>
          <button type="button" className="nav-link">
            Resources
          </button>
          <button type="button" className="nav-link">
            Pricing
          </button>
        </nav>
        <div className="landing-actions">
          <button type="button" className="primary-button" onClick={onSignIn}>
            Sign in
          </button>
        </div>
      </header>

      <main className="landing-hero">
        <div className="hero-copy">
          <span className="hero-kicker">Strategy Collection</span>
          <h1>Unlock strategy and planning for your enterprise</h1>
          <p>
            Align teams, milestones, and feature ideas in one workspace built for
            modern delivery leaders.
          </p>
          <div className="hero-cta">
            <button type="button" className="primary-button" onClick={onSignIn}>
              Sign up free
            </button>
            <button type="button" className="link-button">
              Explore the collection →
            </button>
          </div>
          <div className="hero-stats">
            <div>
              <p className="stat-value">34%</p>
              <p className="stat-label">Faster delivery cycles</p>
            </div>
            <div>
              <p className="stat-value">12</p>
              <p className="stat-label">Milestones on track</p>
            </div>
            <div>
              <p className="stat-value">98%</p>
              <p className="stat-label">Stakeholder visibility</p>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-header">
              <span>Pulse dashboard</span>
              <span className="pill success">On track</span>
            </div>
            <div className="visual-body">
              <div className="metric">
                <span className="metric-label">Milestones</span>
                <span className="metric-value">8 complete</span>
              </div>
              <div className="metric">
                <span className="metric-label">Risks</span>
                <span className="metric-value warning">1 at risk</span>
              </div>
              <div className="progress-track">
                <span style={{ width: '78%' }} />
              </div>
            </div>
          </div>
          <div className="visual-grid">
            <div className="mini-card">
              <p className="mini-title">Feature ideas</p>
              <p className="mini-value">24 suggestions</p>
            </div>
            <div className="mini-card">
              <p className="mini-title">Announcements</p>
              <p className="mini-value">3 updates today</p>
            </div>
            <div className="mini-card">
              <p className="mini-title">Team velocity</p>
              <p className="mini-value">+18% this month</p>
            </div>
          </div>
        </div>
      </main>

      <section className="landing-section">
        <div className="section-copy">
          <h2>Explore the Strategy Collection</h2>
          <p>
            Project Pulse keeps leadership teams aligned with real-time
            visibility, milestone timelines, and a place to capture product
            feedback.
          </p>
          <button type="button" className="link-button">
            Explore the collection →
          </button>
        </div>
        <div className="section-card">
          <div className="section-card-top">
            <span className="pill neutral">New</span>
            <span>Weekly pulse report</span>
          </div>
          <div className="section-card-body">
            <div className="bar-row">
              <span>Milestones</span>
              <div className="bar">
                <span style={{ width: '62%' }} />
              </div>
            </div>
            <div className="bar-row">
              <span>Delivery</span>
              <div className="bar">
                <span style={{ width: '84%' }} />
              </div>
            </div>
            <div className="bar-row">
              <span>Feedback</span>
              <div className="bar">
                <span style={{ width: '48%' }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="pulse-structure">
        <div className="pulse-structure-heading">
          <h2>Take your Project Pulse from plan to progress</h2>
          <p>
            A unified view of milestones, capacity, and strategic initiatives,
            modeled for how Project Pulse teams deliver.
          </p>
        </div>
        <div className="pulse-grid">
          <div className="pulse-card span-4">
            <div className="pulse-card-title">Milestone health signals</div>
            <div className="pulse-metrics">
              <div>
                <p className="pulse-metric-value">65%</p>
                <p className="pulse-metric-label">Discovery</p>
              </div>
              <div>
                <p className="pulse-metric-value">64%</p>
                <p className="pulse-metric-label">Build</p>
              </div>
              <div>
                <p className="pulse-metric-value">46%</p>
                <p className="pulse-metric-label">Launch</p>
              </div>
              <div>
                <p className="pulse-metric-value">92%</p>
                <p className="pulse-metric-label">Enablement</p>
              </div>
            </div>
            <div className="pulse-progress">
              <span style={{ width: '72%' }} />
            </div>
          </div>

          <div className="pulse-card span-2">
            <div className="pulse-card-title">OKR hub</div>
            <div className="pulse-tag-row">
              <span className="pulse-pill neutral">2 off track</span>
              <span className="pulse-pill warning">1 at risk</span>
              <span className="pulse-pill success">6 on track</span>
              <span className="pulse-pill info">8 completed</span>
            </div>
            <p className="pulse-card-note">
              Roll up outcomes and delivery signals into one hub.
            </p>
          </div>

          <div className="pulse-card span-4">
            <div className="pulse-card-title">Forecast vs capacity</div>
            <div className="pulse-bar-row">
              <span>Delivery load</span>
              <span className="pulse-bar-value">75%</span>
            </div>
            <div className="pulse-bar">
              <span style={{ width: '75%' }} />
            </div>
            <div className="pulse-bar-row muted">
              <span>Forecast: 1,781 of 2,374 member weeks</span>
              <span>Source: Pulse</span>
            </div>
          </div>

          <div className="pulse-card span-2">
            <div className="pulse-card-title">Strategy room</div>
            <div className="pulse-tree">
              <div className="pulse-tree-item">Mission</div>
              <div className="pulse-tree-item">Vision</div>
              <div className="pulse-tree-item">Values</div>
              <div className="pulse-tree-item">North stars</div>
              <div className="pulse-tree-item">Initiatives</div>
              <div className="pulse-tree-item">Programs</div>
            </div>
          </div>

          <div className="pulse-card span-6">
            <div className="pulse-card-title">Program board</div>
            <div className="pulse-board">
              <div className="pulse-board-column">
                <span className="pulse-board-title">Sprint 23</span>
                <span className="pulse-chip success">Ready</span>
                <span className="pulse-chip neutral">Refine</span>
                <span className="pulse-chip neutral">Align</span>
              </div>
              <div className="pulse-board-column">
                <span className="pulse-board-title">Sprint 24</span>
                <span className="pulse-chip warning">Risk</span>
                <span className="pulse-chip neutral">Scope</span>
                <span className="pulse-chip success">Ship</span>
              </div>
              <div className="pulse-board-column">
                <span className="pulse-board-title">Sprint 25</span>
                <span className="pulse-chip neutral">Design</span>
                <span className="pulse-chip success">Build</span>
                <span className="pulse-chip neutral">Review</span>
              </div>
              <div className="pulse-board-column">
                <span className="pulse-board-title">Sprint 26</span>
                <span className="pulse-chip neutral">QA</span>
                <span className="pulse-chip warning">Blocker</span>
                <span className="pulse-chip neutral">Docs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-band">
        <div className="feature-card">
          <span className="pill neutral">Portfolio</span>
          <h3>Align strategy to delivery</h3>
          <p>
            Map initiatives to milestones and keep every team focused on the
            outcomes that matter most.
          </p>
        </div>
        <div className="feature-card">
          <span className="pill neutral">Programs</span>
          <h3>Coordinate cross-team work</h3>
          <p>
            Track dependencies, owners, and release readiness in a shared view.
          </p>
        </div>
        <div className="feature-card">
          <span className="pill neutral">Insights</span>
          <h3>Surface delivery signals</h3>
          <p>
            Monitor progress, risks, and feedback with weekly pulse snapshots.
          </p>
        </div>
      </section>

      <section className="split-section">
        <div className="split-copy">
          <h2>Plans that flex with your teams</h2>
          <p>
            Build resilient roadmaps that adapt as priorities shift. See how
            milestones, deliverables, and product ideas connect in one view.
          </p>
          <ul className="checklist">
            <li>Portfolio roadmaps with confidence scoring</li>
            <li>Milestone timeline view with completion health</li>
            <li>Feature suggestion intake and likes</li>
            <li>Announcements for stakeholders</li>
          </ul>
          <button type="button" className="primary-button" onClick={onSignIn}>
            Start planning
          </button>
        </div>
        <div className="split-visual">
          <div className="split-panel">
            <p className="split-title">Quarterly plan</p>
            <div className="split-row">
              <span>Discovery</span>
              <span className="pill success">Complete</span>
            </div>
            <div className="split-row">
              <span>Build</span>
              <span className="pill neutral">In progress</span>
            </div>
            <div className="split-row">
              <span>Launch</span>
              <span className="pill neutral">Planned</span>
            </div>
            <div className="split-progress">
              <span style={{ width: '72%' }} />
            </div>
          </div>
          <div className="split-panel">
            <p className="split-title">Team focus</p>
            <div className="focus-grid">
              <div>
                <p className="focus-value">6</p>
                <p className="focus-label">Teams aligned</p>
              </div>
              <div>
                <p className="focus-value">2</p>
                <p className="focus-label">Risks flagged</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="testimonial-section">
        <div className="testimonial-card">
          <p className="quote">
            “Project Pulse keeps our leadership team aligned. The milestone
            timeline and notes feed replaced three separate spreadsheets.”
          </p>
          <div>
            <p className="quote-author">Priya Shah</p>
            <p className="quote-role">VP of Product, NovaLabs</p>
          </div>
        </div>
        <div className="testimonial-card">
          <p className="quote">
            “We finally have visibility into delivery health and feature demand
            without extra status meetings.”
          </p>
          <div>
            <p className="quote-author">Evan Brooks</p>
            <p className="quote-role">Program Manager, Orbitix</p>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <div>
          <h2>See your project pulse instantly</h2>
          <p>Jump in and explore the dashboard experience today.</p>
        </div>
        <button type="button" className="primary-button" onClick={onSignIn}>
          Sign in to continue
        </button>
      </section>
    </div>
  )
}

export default Landing
