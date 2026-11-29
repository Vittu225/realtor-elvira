import Hero from './components/Hero'
import Services from './components/Services'
import LeadForm from './components/LeadForm'
import Contacts from './components/Contacts'
import styles from './App.module.css'
import Certificates from './components/Certificates'

function App() {
  return (
    <div className={styles.page}>
      <Hero />
      <Certificates />
      <Services />
      <LeadForm />
      <Contacts />
    </div>
  )
}

export default App
