import './Experience.css'

const actions = [
  { title: 'Visit Our Store', text: 'Find a boutique near you for a personal viewing.' },
  { title: 'Book Appointment', text: 'Reserve time with our jewellery consultants.' },
  { title: 'Talk to an Expert', text: 'Get guidance on design, purity and sizing.' },
  { title: 'Old Gold Exchange', text: 'Exchange your gold with transparent valuation.' },
]

export default function Experience() {
  return (
    <section className="section experience" id="experience">
      <div className="container">
        <div className="section-head reveal">
          <p className="section-eyebrow">Urvashi experience</p>
          <h2 className="section-title">Find a boutique or book a consultation</h2>
          <p className="section-sub">
            Whether you are choosing bridal jewellery or a thoughtful gift, we are here to guide you.
          </p>
        </div>

        <div className="experience-grid">
          {actions.map((action, index) => (
            <a
              key={action.title}
              href="#top"
              className="experience-card reveal"
              style={{ transitionDelay: `${index * 70}ms` }}
            >
              <h3>{action.title}</h3>
              <p>{action.text}</p>
              <span>Continue</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
