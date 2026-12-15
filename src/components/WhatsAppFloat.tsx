import './WhatsAppFloat.css'

const WHATSAPP_NUMBER = '918602855230'
const WHATSAPP_MESSAGE = encodeURIComponent(
  'Hi Urvashi Jewellers, I would like to enquire about your jewellery.',
)

export default function WhatsAppFloat() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`

  return (
    <a
      className="whatsapp-float"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M16.04 3C9.4 3 4 8.36 4 14.96c0 2.1.55 4.14 1.6 5.95L4 29l8.3-2.17a12.1 12.1 0 0 0 3.74.59h.01c6.64 0 12.04-5.36 12.04-11.96C28.09 8.36 22.68 3 16.04 3zm0 21.8c-1.24 0-2.46-.33-3.53-.95l-.25-.15-4.92 1.29 1.31-4.8-.16-.26a9.7 9.7 0 0 1-1.5-5.17c0-5.37 4.4-9.74 9.82-9.74 5.42 0 9.82 4.37 9.82 9.74 0 5.37-4.4 9.74-9.82 9.74zm5.38-7.3c-.29-.15-1.73-.85-2-.95-.27-.1-.46-.15-.66.15-.2.29-.76.95-.93 1.14-.17.2-.34.22-.63.07-.29-.15-1.23-.45-2.34-1.44-.86-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.59.13-.13.29-.34.43-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.52-.07-.15-.66-1.58-.9-2.16-.24-.58-.48-.5-.66-.51h-.56c-.2 0-.52.07-.79.37-.27.29-1.04 1.01-1.04 2.46s1.07 2.86 1.22 3.05c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.73-.71 1.97-1.39.24-.68.24-1.26.17-1.39-.07-.12-.26-.2-.55-.34z"
        />
      </svg>
      <span className="whatsapp-float-label">Chat on WhatsApp</span>
    </a>
  )
}
