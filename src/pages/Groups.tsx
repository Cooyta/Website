import { Navigate } from 'react-router-dom'

// Groups page redirects to the full-featured Communities page
const Groups = () => {
  return <Navigate to="/communities" replace />
}

export default Groups