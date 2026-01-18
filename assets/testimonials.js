class TestimonialsSection {
  constructor() {
    this.init();
  }

  init() {
    this.setupAOS();
    this.setupCounters();
    this.setupAutoRotation();
  }

  setupAOS() {
    // Simple AOS-like animation observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('[data-aos]').forEach(el => {
      observer.observe(el);
    });
  }

  setupCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    
    const animateCounter = (counter) => {
      const target = parseInt(counter.dataset.count);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const updateCounter = () => {
        current += step;
        if (current < target) {
          counter.textContent = Math.floor(current).toLocaleString();
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };

      updateCounter();
    };

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counters.forEach(counter => {
      counterObserver.observe(counter);
    });
  }

  setupAutoRotation() {
    const grids = document.querySelectorAll('.testimonials-grid[data-auto-rotate="true"]');
    
    grids.forEach(grid => {
      const cards = grid.querySelectorAll('.testimonial-card');
      const speed = parseInt(grid.dataset.rotateSpeed) * 1000 || 5000;
      let currentIndex = 0;

      const highlightCard = (index) => {
        cards.forEach((card, i) => {
          card.style.transform = i === index ? 'scale(1.02)' : 'scale(1)';
          card.style.zIndex = i === index ? '10' : '1';
        });
      };

      setInterval(() => {
        highlightCard(currentIndex);
        currentIndex = (currentIndex + 1) % cards.length;
      }, speed);
    });
  }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new TestimonialsSection();
});

// Handle dynamic section loading (for theme editor)
document.addEventListener('shopify:section:load', (event) => {
  if (event.target.querySelector('.testimonials-section')) {
    new TestimonialsSection();
  }
});