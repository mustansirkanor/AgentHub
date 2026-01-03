const Footer = () => {
  return (
    <footer className="bg-[#3F9AAE] text-white py-0 mt-20">
      <div className="container-custom">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-pacifico text-white mb-4">AgentHub</h3>
            <p className="text-gray-300 text-sm">
              Your marketplace for AI agents. Build, share, and deploy intelligent workflows.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/agents" className="text-gray-300 hover:text-white">Explore Agents</a></li>
              <li><a href="/upload-agent" className="text-gray-300 hover:text-white">Upload Agent</a></li>
              <li><a href="/subscription" className="text-gray-300 hover:text-white">Pricing</a></li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-white mb-4">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-gray-300 hover:text-white">Documentation</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white">API Reference</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white">Community</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="font-semibold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="text-gray-300 hover:text-white">About Us</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white">Contact</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-sm text-gray-300">
          <p>&copy; 2025 AgentHub. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
