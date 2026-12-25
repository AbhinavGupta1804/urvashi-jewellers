import './Experience.css'

const WHATSAPP_NUMBER = '918602855230'
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hi Urvashi Jewellers, I would like to talk to your jewellery expert.',
)
const BOOKING_URL = 'https://cal.com/ojas-soni-f8zeok/jewellery-consultation'

export default function Experience() {
  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`

  return (
    <section className="section experience" id="experience">
      <div className="container experience-layout reveal">
        <div className="experience-photo">
          <img
            src="/expert.jpg"
            alt="Urvashi Jewellers jewellery expert"
            loading="lazy"
          />
        </div>

        <div className="experience-copy">
          <p className="section-eyebrow">Talk to our expert</p>
          <h2 className="section-title">Guidance you can trust, from someone who knows jewellery</h2>
          <p className="experience-lead">
            Choosing the right piece should feel personal — not rushed. Our expert helps you
            with design, purity, sizing and budget, so every decision feels clear and confident.
          </p>
          <ul className="experience-points">
            <li>Honest advice on gold, diamond and silver pieces</li>
            <li>Help matching styles for wedding, gifting or daily wear</li>
            <li>Quick answers on weight, purity and custom requests</li>
          </ul>
          <div className="experience-actions">
            <a
              className="btn btn-primary"
              href={BOOKING_URL}
              target="_blank"
              rel="noreferrer"
            >
              Book Appointment
            </a>
            <a
              className="btn btn-outline"
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
            >
              Chat on WhatsApp
            </a>
          </div>
          <p className="experience-note">Usually replies within a few minutes · +91 86028 55230</p>
        </div>
      </div>
    </section>
  )
}
