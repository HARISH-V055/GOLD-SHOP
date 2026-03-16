import Navbar from './layout/Navbar'
import Footer from './layout/Footer'
import BottomNav from './layout/BottomNav'
import InstallPrompt from '../components/InstallPrompt'

const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow pb-16 lg:pb-0">
        {children}
      </main>
      <Footer />
      <BottomNav />
      <InstallPrompt />
    </div>
  )
}

export default PublicLayout

