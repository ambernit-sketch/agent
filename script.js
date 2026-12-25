// ==========================================
// Interactivity - Enhanced LIC Agent Recruitment Website
// ==========================================

/**
 * Mobile menu toggle
 */
const navToggle = document.createElement('button');
navToggle.className = 'nav-toggle';
navToggle.setAttribute('aria-label', 'Open navigation');
navToggle.innerHTML = '☰';
navToggle.style.display = 'none';
navToggle.style.position = 'fixed';
navToggle.style.top = '80px';
navToggle.style.right = '20px';
navToggle.style.zIndex = '101';
navToggle.style.background = 'none';
navToggle.style.border = 'none';
navToggle.style.fontSize = '2rem';
navToggle.style.color = '#1e293b';
navToggle.style.cursor = 'pointer';

document.querySelector('.navbar').appendChild(navToggle);

const navLinks = document.querySelector('.nav-links');
navToggle.addEventListener('click', () => {
  if (navLinks.style.display === 'flex') {
    navLinks.style.display = 'none';
  } else {
    navLinks.style.display = 'flex';
    navLinks.style.flexDirection = 'column';
    navLinks.style.width = '200px';
    navLinks.style.background = '#f8fafc';
    navLinks.style.padding = '20px';
    navLinks.style.position = 'absolute';
  }
});

/**
 * Scroll reveal on section enter
 */
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

// Observe all sections
document.querySelectorAll('section').forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(20px)';
  section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(section);
});

/**
 * Smooth scroll for anchor links
 */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

/**
 * Sticky header background change on scroll
 */
const header = document.querySelector('.navbar');
let lastScroll = 0;

window.addEventListener('scroll', () => {
  const currentScroll = window.pageYOffset;

  if (currentScroll > lastScroll && currentScroll > 80) {
    // Scrolling down - add shadow
    header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.15)';
    header.style.backgroundColor = 'rgba(30, 41, 59, 0.95)';
  } else {
    // Scrolling up - remove shadow
    header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
    header.style.backgroundColor = '';
  }

  lastScroll = currentScroll;
}, { passive: true });

/**
 * Recruitment form handling with localStorage lead tracking
 */
document.getElementById('recruitment-form').addEventListener('submit', function(e) {
  e.preventDefault();

  const form = this;
  const submitBtn = form.querySelector('.btn-submit');
  const formData = new FormData(form);

  // Validate all required fields
  let isValid = true;
  formData.forEach((value, key) => {
    const input = form.querySelector(`[name="${key}"]`);
    if (input && input.hasAttribute('required') && !value.trim()) {
      isValid = false;
      input.style.borderColor = 'var(--error)';
      input.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
    }
  });

  if (!isValid) {
    showFlashMessage('Please fill in all required fields marked with *', 'error');
    return;
  }

  // Show loading state
  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  // Prepare lead data
  const lead = {
    id: Date.now(),
    fullName: formData.get('full-name'),
    mobileNumber: formData.get('mobile-number'),
    email: formData.get('email'),
    city: formData.get('city'),
    state: formData.get('state'),
    profession: formData.get('profession'),
    language: formData.get('language'),
    interest: formData.get('interest'),
    bestContactTime: formData.get('best-contact'),
    consent: formData.get('consent') === 'on',
    timestamp: new Date().toISOString(),
    status: 'new' // new lead
  };

  // Store lead in localStorage for lead tracking
  const leads = JSON.parse(localStorage.getItem('licLeads') || '[]');
  leads.push(lead);
  localStorage.setItem('licLeads', JSON.stringify(leads));

  // Show success message
  showFlashMessage(`Application submitted successfully! Your Lead ID is #${lead.id}. Amber Chouhan will contact you soon.`, 'success');

  // Reset form
  form.reset();

  // Re-enable button after a delay
  setTimeout(() => {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Application';
  }, 3000);
});

/**
 * Flash message system
 */
function showFlashMessage(message, type = 'info') {
  const container = document.getElementById('flash-messages');
  if (!container) return;

  const msgDiv = document.createElement('div');
  msgDiv.className = `flash-message flash-message-${type}`;
  msgDiv.innerHTML = `
    <div style="display: flex; align-items: center; gap: 10px;">
      ${type === 'success' ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="var(--success)" stroke="none"><path d="M20 6L9 17l-5-5"/></svg>' : '<svg width="20" height="20" viewBox="0 0 24 24" fill="var(--error)" stroke="none"><path d="M18 6L6 18M6 6l12 12"/></svg>'}
      <span>${message}</span>
    </div>
  `;

  container.appendChild(msgDiv);

  // Auto-remove after 5 seconds
  setTimeout(() => {
    msgDiv.style.opacity = '0';
    msgDiv.style.transition = 'opacity 0.3s ease';
    setTimeout(() => msgDiv.remove(), 300);
  }, 5000);
}

/**
 * Chatbot widget functionality
 */
document.addEventListener('DOMContentLoaded', () => {
  const chatbotWidget = document.getElementById('chatbot-widget');
  const chatbotClose = chatbotWidget.querySelector('.chatbot-close');
  const chatbotInput = document.getElementById('chatbot-input');
  const sendBtn = document.getElementById('send-btn');
  const chatbotMessages = document.getElementById('chatbot-messages');

  // Toggle chatbot visibility
  chatbotClose.addEventListener('click', () => {
    chatbotWidget.classList.remove('active');
  });

  // Send button click
  sendBtn.addEventListener('click', sendChatbotMessage);

  // Input Enter key
  chatbotInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendChatbotMessage();
    }
  });

  // Send message function
  function sendChatbotMessage() {
    const message = chatbotInput.value.trim();
    if (!message) return;

    // Add user message
    addChatbotMessage(message, 'user');
    chatbotInput.value = '';

    // Process and respond
    setTimeout(() => {
      const response = getChatbotResponse(message);
      addChatbotMessage(response, 'bot');
    }, 500);
  }

  function addChatbotMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.style.padding = '8px 12px';
    msgDiv.style.marginBottom = '8px';
    msgDiv.style.borderRadius = 'var(--radius-md)';
    msgDiv.style.maxWidth = '80%';
    msgDiv.style.wordBreak = 'break-word';

    if (sender === 'user') {
      msgDiv.style.backgroundColor = 'var(--primary)';
      msgDiv.style.color = 'var(--white)';
      msgDiv.style.marginLeft = 'auto';
      msgDiv.style.textAlign = 'right';
    } else {
      msgDiv.style.backgroundColor = 'var(--light)';
      msgDiv.style.color = 'var(--navy)';
      msgDiv.style.marginRight = 'auto';
    }

    msgDiv.textContent = text;
    chatbotMessages.appendChild(msgDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  // Predefined FAQ responses
  function getChatbotResponse(message) {
    const lowerMsg = message.toLowerCase();

    if (lowerMsg.includes('training') || lowerMsg.includes('train')) {
      return 'Amber provides comprehensive LIC training for all new candidates. The training covers product knowledge, sales techniques, and compliance. You\'ll receive step-by-step guidance through the official LIC joining process.';
    }

    if (lowerMsg.includes('income') || lowerMsg.includes('earning') || lowerMsg.includes('earn')) {
      return 'Earnings as an LIC Agent are performance-linked based on applicable LIC rules. Your income depends on your dedication, the relationships you build, and the policies you sell. Amber will guide you through the income potential during your mentoring sessions.';
    }

    if (lowerMsg.includes('flexible') || lowerMsg.includes('schedule')) {
      return 'Yes! The LIC agent career offers flexible working hours. You can choose part-time or full-time and plan your work around your own schedule. This makes it ideal for homemakers, students, working professionals, and retired persons.';
    }

    if (lowerMsg.includes('lic') && lowerMsg.includes('agent')) {
      return 'Becoming an LIC Agent involves joining LIC through official channels with proper training and licensing. As an independent recruitment website, we help aspiring candidates understand the process and connect with mentors like Amber Chouhan who provide personal guidance.';
    }

    if (lowerMsg.includes('bhopal') || lowerMsg.includes('madhya pradesh')) {
      return 'Amber is based in Bhopal, Madhya Pradesh, but recruitment guidance is available online for candidates across India (Pan India). Location is not a barrier - candidates from all states can pursue this career opportunity.';
    }

    if (lowerMsg.includes('whatsapp') || lowerMsg.includes('contact')) {
      return 'You can connect with Amber directly on WhatsApp at 9977000934. She provides one-to-one mentoring and step-by-step guidance through the LIC agent career opportunity. The WhatsApp contact is also available in the footer of this website.';
    }

    if (lowerMsg.includes('about') || lowerMsg.includes('who')) {
      return 'I\'m the Amber Career Assistant, here to help you explore the LIC Agent career opportunity. I can answer questions about training, earnings, flexibility, the application process, and more. Ask me anything!';
    }

    // Default response
    return 'I\'m here to help you explore the LIC Agent career opportunity! I can provide information about training, earnings, flexibility, the application process, and what to expect. You can also connect with Amber directly on WhatsApp at 9977000934 for personal guidance.';
  }
});

/**
 * Scroll reveal with intersection observer
 */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.benefit-card, .success-card, .product-card, .apply-form-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  revealObserver.observe(el);
});

/**
 * Form field validation on focus
 */
document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(field => {
  field.addEventListener('focus', () => {
    field.style.borderColor = 'var(--accent-yellow)';
    field.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
  });

  field.addEventListener('blur', () => {
    if (!field.value) {
      field.style.borderColor = 'rgba(255, 255, 255, 0.3)';
      field.style.backgroundColor = 'rgba(255, 255, 255, 0.2)';
    }
  });
});

/*
 * Counter animation for next-steps
 */
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const ol = entry.target.querySelector('ol');
        if (ol) {
          ol.style.opacity = '1';
          ol.style.transform = 'translateY(0)';
        }
      }
    });
  }, { threshold: 0.5 });

  const nextSteps = document.querySelector('.next-steps');
  if (nextSteps) {
    nextSteps.style.opacity = '0';
    nextSteps.style.transform = 'translateY(20px)';
    nextSteps.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(nextSteps);
  }
});