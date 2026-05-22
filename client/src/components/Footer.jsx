export default function Footer() {
  return (
    <footer className="bg-white border-t mt-auto py-6 text-center text-sm">
      <p style={{ color: '#D0BBA0' }}>
        © {new Date().getFullYear()} GIU Nexus — AI-Powered Career & Talent Platform
      </p>
      <p className="mt-1" style={{ color: '#D0BBA0' }}>
        German International University · Software Engineering Spring 2026
      </p>
    </footer>
  );
}