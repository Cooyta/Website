import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

const resources = {
  en: {
    translation: {
      // Navigation
      'nav.home': 'Home',
      'nav.search': 'Search',
      'nav.auctions': 'Auctions',
      'nav.services': 'Services',
      'nav.groups': 'Groups',
      'nav.profile': 'Profile',
      'nav.cart': 'Cart',
      'nav.messages': 'Messages',

      // Common
      'common.loading': 'Loading...',
      'common.error': 'An error occurred',
      'common.save': 'Save',
      'common.cancel': 'Cancel',
      'common.delete': 'Delete',
      'common.edit': 'Edit',
      'common.view': 'View',
      'common.back': 'Back',
      'common.next': 'Next',
      'common.previous': 'Previous',
      'common.submit': 'Submit',
      'common.search': 'Search',
      'common.filter': 'Filter',
      'common.sort': 'Sort',
      'common.price': 'Price',
      'common.quantity': 'Quantity',
      'common.total': 'Total',
      'common.addToCart': 'Add to Cart',
      'common.buyNow': 'Buy Now',
      'common.bid': 'Place Bid',

      // Auth
      'auth.signIn': 'Sign In',
      'auth.signUp': 'Sign Up',
      'auth.signOut': 'Sign Out',
      'auth.email': 'Email',
      'auth.password': 'Password',
      'auth.confirmPassword': 'Confirm Password',
      'auth.forgotPassword': 'Forgot Password?',
      'auth.resetPassword': 'Reset Password',
      'auth.continueWithGoogle': 'Continue with Google',

      // Products
      'product.title': 'Title',
      'product.description': 'Description',
      'product.price': 'Price',
      'product.category': 'Category',
      'product.condition': 'Condition',
      'product.brand': 'Brand',
      'product.tags': 'Tags',
      'product.specifications': 'Specifications',
      'product.reviews': 'Reviews',
      'product.questions': 'Questions',
      'product.shipping': 'Shipping',
      'product.returns': 'Returns',

      // Auctions
      'auction.currentBid': 'Current Bid',
      'auction.startingPrice': 'Starting Price',
      'auction.reservePrice': 'Reserve Price',
      'auction.timeLeft': 'Time Left',
      'auction.bidHistory': 'Bid History',
      'auction.placeBid': 'Place Bid',
      'auction.watch': 'Watch Auction',
      'auction.unwatch': 'Unwatch',

      // Services
      'service.request': 'Request Service',
      'service.offers': 'Service Offers',
      'service.deliveryTime': 'Delivery Time',
      'service.revisions': 'Revisions',
      'service.portfolio': 'Portfolio',

      // Messages
      'message.typeMessage': 'Type a message...',
      'message.send': 'Send',
      'message.attach': 'Attach File',
      'message.online': 'Online',
      'message.offline': 'Offline',
      'message.typing': 'typing...',

      // Notifications
      'notification.newMessage': 'New message',
      'notification.newBid': 'New bid on your auction',
      'notification.orderUpdate': 'Order update',
      'notification.like': 'Someone liked your post',
      'notification.comment': 'New comment on your post',

      // Errors
      'error.network': 'Network error. Please check your connection.',
      'error.unauthorized': 'You are not authorized to perform this action.',
      'error.notFound': 'The requested resource was not found.',
      'error.validation': 'Please check your input and try again.',
      'error.server': 'Server error. Please try again later.',

      // Success
      'success.saved': 'Changes saved successfully',
      'success.deleted': 'Item deleted successfully',
      'success.added': 'Item added successfully',
      'success.sent': 'Message sent successfully',
    }
  },
  es: {
    translation: {
      // Navigation
      'nav.home': 'Inicio',
      'nav.search': 'Buscar',
      'nav.auctions': 'Subastas',
      'nav.services': 'Servicios',
      'nav.groups': 'Grupos',
      'nav.profile': 'Perfil',
      'nav.cart': 'Carrito',
      'nav.messages': 'Mensajes',

      // Common
      'common.loading': 'Cargando...',
      'common.error': 'Ocurrió un error',
      'common.save': 'Guardar',
      'common.cancel': 'Cancelar',
      'common.delete': 'Eliminar',
      'common.edit': 'Editar',
      'common.view': 'Ver',
      'common.back': 'Atrás',
      'common.next': 'Siguiente',
      'common.previous': 'Anterior',
      'common.submit': 'Enviar',
      'common.search': 'Buscar',
      'common.filter': 'Filtrar',
      'common.sort': 'Ordenar',
      'common.price': 'Precio',
      'common.quantity': 'Cantidad',
      'common.total': 'Total',
      'common.addToCart': 'Agregar al Carrito',
      'common.buyNow': 'Comprar Ahora',
      'common.bid': 'Ofertar',

      // Auth
      'auth.signIn': 'Iniciar Sesión',
      'auth.signUp': 'Registrarse',
      'auth.signOut': 'Cerrar Sesión',
      'auth.email': 'Correo Electrónico',
      'auth.password': 'Contraseña',
      'auth.confirmPassword': 'Confirmar Contraseña',
      'auth.forgotPassword': '¿Olvidaste tu contraseña?',
      'auth.resetPassword': 'Restablecer Contraseña',
      'auth.continueWithGoogle': 'Continuar con Google',

      // Products
      'product.title': 'Título',
      'product.description': 'Descripción',
      'product.price': 'Precio',
      'product.category': 'Categoría',
      'product.condition': 'Condición',
      'product.brand': 'Marca',
      'product.tags': 'Etiquetas',
      'product.specifications': 'Especificaciones',
      'product.reviews': 'Reseñas',
      'product.questions': 'Preguntas',
      'product.shipping': 'Envío',
      'product.returns': 'Devoluciones',

      // Auctions
      'auction.currentBid': 'Oferta Actual',
      'auction.startingPrice': 'Precio Inicial',
      'auction.reservePrice': 'Precio de Reserva',
      'auction.timeLeft': 'Tiempo Restante',
      'auction.bidHistory': 'Historial de Ofertas',
      'auction.placeBid': 'Hacer Oferta',
      'auction.watch': 'Seguir Subasta',
      'auction.unwatch': 'Dejar de Seguir',

      // Services
      'service.request': 'Solicitar Servicio',
      'service.offers': 'Ofertas de Servicio',
      'service.deliveryTime': 'Tiempo de Entrega',
      'service.revisions': 'Revisiones',
      'service.portfolio': 'Portafolio',

      // Messages
      'message.typeMessage': 'Escribe un mensaje...',
      'message.send': 'Enviar',
      'message.attach': 'Adjuntar Archivo',
      'message.online': 'En línea',
      'message.offline': 'Desconectado',
      'message.typing': 'escribiendo...',

      // Notifications
      'notification.newMessage': 'Nuevo mensaje',
      'notification.newBid': 'Nueva oferta en tu subasta',
      'notification.orderUpdate': 'Actualización de pedido',
      'notification.like': 'A alguien le gustó tu publicación',
      'notification.comment': 'Nuevo comentario en tu publicación',

      // Errors
      'error.network': 'Error de red. Verifica tu conexión.',
      'error.unauthorized': 'No estás autorizado para realizar esta acción.',
      'error.notFound': 'El recurso solicitado no fue encontrado.',
      'error.validation': 'Verifica tus datos e intenta nuevamente.',
      'error.server': 'Error del servidor. Inténtalo más tarde.',

      // Success
      'success.saved': 'Cambios guardados exitosamente',
      'success.deleted': 'Elemento eliminado exitosamente',
      'success.added': 'Elemento agregado exitosamente',
      'success.sent': 'Mensaje enviado exitosamente',
    }
  },
  fr: {
    translation: {
      // Navigation
      'nav.home': 'Accueil',
      'nav.search': 'Rechercher',
      'nav.auctions': 'Enchères',
      'nav.services': 'Services',
      'nav.groups': 'Groupes',
      'nav.profile': 'Profil',
      'nav.cart': 'Panier',
      'nav.messages': 'Messages',

      // Common
      'common.loading': 'Chargement...',
      'common.error': 'Une erreur s\'est produite',
      'common.save': 'Sauvegarder',
      'common.cancel': 'Annuler',
      'common.delete': 'Supprimer',
      'common.edit': 'Modifier',
      'common.view': 'Voir',
      'common.back': 'Retour',
      'common.next': 'Suivant',
      'common.previous': 'Précédent',
      'common.submit': 'Soumettre',
      'common.search': 'Rechercher',
      'common.filter': 'Filtrer',
      'common.sort': 'Trier',
      'common.price': 'Prix',
      'common.quantity': 'Quantité',
      'common.total': 'Total',
      'common.addToCart': 'Ajouter au Panier',
      'common.buyNow': 'Acheter Maintenant',
      'common.bid': 'Enchérir',

      // Auth
      'auth.signIn': 'Se Connecter',
      'auth.signUp': 'S\'inscrire',
      'auth.signOut': 'Se Déconnecter',
      'auth.email': 'Email',
      'auth.password': 'Mot de Passe',
      'auth.confirmPassword': 'Confirmer le Mot de Passe',
      'auth.forgotPassword': 'Mot de passe oublié ?',
      'auth.resetPassword': 'Réinitialiser le Mot de Passe',
      'auth.continueWithGoogle': 'Continuer avec Google',

      // Products
      'product.title': 'Titre',
      'product.description': 'Description',
      'product.price': 'Prix',
      'product.category': 'Catégorie',
      'product.condition': 'État',
      'product.brand': 'Marque',
      'product.tags': 'Étiquettes',
      'product.specifications': 'Spécifications',
      'product.reviews': 'Avis',
      'product.questions': 'Questions',
      'product.shipping': 'Livraison',
      'product.returns': 'Retours',

      // Auctions
      'auction.currentBid': 'Enchère Actuelle',
      'auction.startingPrice': 'Prix de Départ',
      'auction.reservePrice': 'Prix de Réserve',
      'auction.timeLeft': 'Temps Restant',
      'auction.bidHistory': 'Historique des Enchères',
      'auction.placeBid': 'Faire une Enchère',
      'auction.watch': 'Suivre l\'Enchère',
      'auction.unwatch': 'Ne Plus Suivre',

      // Services
      'service.request': 'Demander un Service',
      'service.offers': 'Offres de Service',
      'service.deliveryTime': 'Délai de Livraison',
      'service.revisions': 'Révisions',
      'service.portfolio': 'Portefeuille',

      // Messages
      'message.typeMessage': 'Tapez un message...',
      'message.send': 'Envoyer',
      'message.attach': 'Joindre un Fichier',
      'message.online': 'En ligne',
      'message.offline': 'Hors ligne',
      'message.typing': 'écrit...',

      // Notifications
      'notification.newMessage': 'Nouveau message',
      'notification.newBid': 'Nouvelle enchère sur votre article',
      'notification.orderUpdate': 'Mise à jour de commande',
      'notification.like': 'Quelqu\'un a aimé votre publication',
      'notification.comment': 'Nouveau commentaire sur votre publication',

      // Errors
      'error.network': 'Erreur réseau. Vérifiez votre connexion.',
      'error.unauthorized': 'Vous n\'êtes pas autorisé à effectuer cette action.',
      'error.notFound': 'La ressource demandée n\'a pas été trouvée.',
      'error.validation': 'Vérifiez vos données et réessayez.',
      'error.server': 'Erreur serveur. Réessayez plus tard.',

      // Success
      'success.saved': 'Modifications sauvegardées avec succès',
      'success.deleted': 'Élément supprimé avec succès',
      'success.added': 'Élément ajouté avec succès',
      'success.sent': 'Message envoyé avec succès',
    }
  },
  de: {
    translation: {
      // Navigation
      'nav.home': 'Startseite',
      'nav.search': 'Suchen',
      'nav.auctions': 'Auktionen',
      'nav.services': 'Dienstleistungen',
      'nav.groups': 'Gruppen',
      'nav.profile': 'Profil',
      'nav.cart': 'Warenkorb',
      'nav.messages': 'Nachrichten',

      // Common
      'common.loading': 'Laden...',
      'common.error': 'Ein Fehler ist aufgetreten',
      'common.save': 'Speichern',
      'common.cancel': 'Abbrechen',
      'common.delete': 'Löschen',
      'common.edit': 'Bearbeiten',
      'common.view': 'Ansehen',
      'common.back': 'Zurück',
      'common.next': 'Weiter',
      'common.previous': 'Zurück',
      'common.submit': 'Absenden',
      'common.search': 'Suchen',
      'common.filter': 'Filtern',
      'common.sort': 'Sortieren',
      'common.price': 'Preis',
      'common.quantity': 'Menge',
      'common.total': 'Gesamt',
      'common.addToCart': 'In den Warenkorb',
      'common.buyNow': 'Jetzt Kaufen',
      'common.bid': 'Bieten',

      // Auth
      'auth.signIn': 'Anmelden',
      'auth.signUp': 'Registrieren',
      'auth.signOut': 'Abmelden',
      'auth.email': 'E-Mail',
      'auth.password': 'Passwort',
      'auth.confirmPassword': 'Passwort Bestätigen',
      'auth.forgotPassword': 'Passwort Vergessen?',
      'auth.resetPassword': 'Passwort Zurücksetzen',
      'auth.continueWithGoogle': 'Mit Google Fortfahren',

      // Products
      'product.title': 'Titel',
      'product.description': 'Beschreibung',
      'product.price': 'Preis',
      'product.category': 'Kategorie',
      'product.condition': 'Zustand',
      'product.brand': 'Marke',
      'product.tags': 'Tags',
      'product.specifications': 'Spezifikationen',
      'product.reviews': 'Bewertungen',
      'product.questions': 'Fragen',
      'product.shipping': 'Versand',
      'product.returns': 'Rückgaben',

      // Auctions
      'auction.currentBid': 'Aktuelles Gebot',
      'auction.startingPrice': 'Startpreis',
      'auction.reservePrice': 'Mindestpreis',
      'auction.timeLeft': 'Verbleibende Zeit',
      'auction.bidHistory': 'Gebotshistorie',
      'auction.placeBid': 'Gebot Abgeben',
      'auction.watch': 'Auktion Beobachten',
      'auction.unwatch': 'Nicht Mehr Beobachten',

      // Services
      'service.request': 'Service Anfragen',
      'service.offers': 'Service-Angebote',
      'service.deliveryTime': 'Lieferzeit',
      'service.revisions': 'Überarbeitungen',
      'service.portfolio': 'Portfolio',

      // Messages
      'message.typeMessage': 'Nachricht eingeben...',
      'message.send': 'Senden',
      'message.attach': 'Datei Anhängen',
      'message.online': 'Online',
      'message.offline': 'Offline',
      'message.typing': 'tippt...',

      // Notifications
      'notification.newMessage': 'Neue Nachricht',
      'notification.newBid': 'Neues Gebot auf Ihre Auktion',
      'notification.orderUpdate': 'Bestellupdate',
      'notification.like': 'Jemandem hat Ihr Beitrag gefallen',
      'notification.comment': 'Neuer Kommentar zu Ihrem Beitrag',

      // Errors
      'error.network': 'Netzwerkfehler. Bitte überprüfen Sie Ihre Verbindung.',
      'error.unauthorized': 'Sie sind nicht berechtigt, diese Aktion auszuführen.',
      'error.notFound': 'Die angeforderte Ressource wurde nicht gefunden.',
      'error.validation': 'Bitte überprüfen Sie Ihre Eingaben und versuchen Sie es erneut.',
      'error.server': 'Serverfehler. Bitte versuchen Sie es später erneut.',

      // Success
      'success.saved': 'Änderungen erfolgreich gespeichert',
      'success.deleted': 'Element erfolgreich gelöscht',
      'success.added': 'Element erfolgreich hinzugefügt',
      'success.sent': 'Nachricht erfolgreich gesendet',
    }
  }
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    debug: false,

    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  })

export default i18n