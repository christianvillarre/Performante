(() => {
  const form = document.getElementById('contactForm');
  const services = [...document.querySelectorAll('.ct-service input')];
  const requiredFields = ['ctName', 'ctPhone', 'ctEmail', 'ctDetails'].map(id => document.getElementById(id));
  const validEmail = value => /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)*\.[a-zA-Z]{2,}$/.test(value.trim());
  const markField = (field, invalid) => {
    field.closest('.ct-field')?.classList.toggle('is-invalid', invalid);
    field.setAttribute('aria-invalid', String(invalid));
  };
  requiredFields.forEach(field => {
    if (!field) return;
    if (field.type === 'email') {
      field.addEventListener('input', () => markField(field, false));
      field.addEventListener('blur', () => markField(field, Boolean(field.value.trim()) && !validEmail(field.value)));
    } else {
      field.addEventListener('input', () => markField(field, !field.value.trim()));
    }
  });
  services.forEach(input => input.addEventListener('change', () => {
    document.querySelector('.ct-services')?.classList.remove('is-invalid');
    services.forEach(service => service.setAttribute('aria-invalid', 'false'));
  }));
  const phone = document.getElementById('ctPhone');
  if (phone) {
    phone.addEventListener('input', () => {
      const digits = phone.value.replace(/\D/g, '').slice(0, 10);
      phone.value = digits.length > 6
        ? `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
        : digits.length > 3
          ? `(${digits.slice(0, 3)}) ${digits.slice(3)}`
          : digits.length ? `(${digits}` : '';
    });
  }
  const imageInput = document.getElementById('ctImage');
  const imageError = document.getElementById('ctImageError');
  const imageList = document.getElementById('ctImageList');
  const imageSlots = [...document.querySelectorAll('[data-image-slot]')];

  const validateImages = () => {
    if (!imageInput || !imageError || !imageList) return true;
    const files = [...imageInput.files];
    let error = '';
    if (files.length > imageSlots.length) {
      error = 'Choose up to 5 images.';
    } else if (files.some(file => file.type && !file.type.startsWith('image/'))) {
      error = 'Choose image files only.';
    } else if (files.reduce((total, file) => total + file.size, 0) > 7_000_000) {
      error = 'Choose images that total 7 MB or less.';
    }

    // Netlify accepts one attachment per named form field.
    imageSlots.forEach((slot, index) => {
      const selection = new DataTransfer();
      if (!error && files[index]) selection.items.add(files[index]);
      slot.files = selection.files;
    });

    imageList.replaceChildren(...files.map(file => {
      const item = document.createElement('li');
      item.textContent = file.name;
      return item;
    }));
    imageList.hidden = !files.length;
    markField(imageInput, Boolean(error));
    imageError.textContent = error;
    imageError.hidden = !error;
    return !error;
  };
  imageInput?.addEventListener('change', validateImages);

  const captchaError = document.getElementById('ctCaptchaError');
  if (form && captchaError) {
    form.addEventListener('submit', event => {
      let invalid = !validateImages();
      requiredFields.forEach(field => {
        const fieldInvalid = !field.value.trim() || (field.type === 'email' ? !validEmail(field.value) : !field.validity.valid);
        markField(field, fieldInvalid);
        invalid ||= fieldInvalid;
      });
      const servicesInvalid = !services.some(input => input.checked);
      document.querySelector('.ct-services')?.classList.toggle('is-invalid', servicesInvalid);
      services.forEach(service => service.setAttribute('aria-invalid', String(servicesInvalid)));
      invalid ||= servicesInvalid;
      if (invalid) {
        event.preventDefault();
        captchaError.hidden = true;
        return;
      }
      const token = form.querySelector('[name="g-recaptcha-response"]')?.value.trim()
        || window.grecaptcha?.getResponse?.()?.trim();
      if (token) {
        captchaError.hidden = true;
        return;
      }
      event.preventDefault();
      captchaError.hidden = false;
    });
  }
  const year = document.getElementById('pwFooterYear');
  if (year) year.textContent = new Date().getFullYear();

  const submitLink = document.querySelector('.ct-form__submit-link');
  if (submitLink && window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce) and (max-width: 760px)').matches) {
    const label = submitLink.querySelector('.index2-text-link__label');
    const name = label.textContent.trim();
    label.textContent = '';
    const letters = [...name].map(char => {
      const letter = document.createElement('span');
      letter.className = 'index2-text-link__letter';
      letter.textContent = char;
      letter.setAttribute('aria-hidden', 'true');
      label.appendChild(letter);
      return letter;
    });
    const rightArrow = submitLink.querySelector('.hero-project-link__arrow-window--right svg');
    const leftWindow = submitLink.querySelector('.hero-project-link__arrow-window--left');
    const leftArrow = leftWindow.querySelector('svg');
    const underline = submitLink.querySelector('.hero-project-link__underline');
    gsap.set(leftArrow, {x: -24});
    const sweep = gsap.timeline({paused: true})
      .set(underline, {transformOrigin: 'right center', scaleX: 1})
      .to(underline, {scaleX: 0, duration: .24, ease: 'power2.inOut'})
      .set(underline, {transformOrigin: 'left center'})
      .to(underline, {scaleX: 1, duration: .28, ease: 'power2.out'});
    const motion = gsap.timeline({paused: true, defaults: {ease: 'power2.inOut'}})
      .to(rightArrow, {x: 24, duration: .24}, 0)
      .to(letters, {x: 48, duration: .23, stagger: {each: .018, from: 'end'}}, .04)
      .to(leftWindow, {opacity: 1, duration: .01}, .56)
      .to(leftArrow, {x: 0, duration: .24}, .57);
    submitLink.addEventListener('pointerenter', () => {motion.play(); sweep.restart();});
    submitLink.addEventListener('pointerleave', () => motion.reverse());
    submitLink.addEventListener('pointerup', event => {if (event.pointerType === 'touch') motion.reverse();});
    submitLink.addEventListener('pointercancel', () => motion.reverse());
    submitLink.addEventListener('focus', () => {motion.play(); sweep.restart();});
    submitLink.addEventListener('blur', () => motion.reverse());
  }

  if (!window.gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const reviewLink = document.querySelector('.ct-reviews__link');
  if (reviewLink) {
    const label = reviewLink.querySelector('.ct-reviews__link-label');
    const name = label.textContent.trim();
    label.textContent = '';
    const letters = [...name].map(char => {
      const letter = document.createElement('span');
      letter.className = 'ct-reviews__link-letter';
      letter.textContent = char;
      letter.setAttribute('aria-hidden', 'true');
      label.appendChild(letter);
      return letter;
    });
    reviewLink.style.width = `${reviewLink.offsetWidth}px`;
    const leftWindow = reviewLink.querySelector('.ct-reviews__arrow-window--left');
    const leftArrow = leftWindow.querySelector('svg');
    const rightArrow = reviewLink.querySelector('.ct-reviews__arrow-window--right svg');
    const underline = reviewLink.querySelector('.ct-reviews__underline');
    gsap.set(leftArrow, {x: -24});
    const sweep = gsap.timeline({paused: true})
      .set(underline, {transformOrigin: 'right center', scaleX: 1})
      .to(underline, {scaleX: 0, duration: .24, ease: 'power2.inOut'})
      .set(underline, {transformOrigin: 'left center'})
      .to(underline, {scaleX: 1, duration: .28, ease: 'power2.out'});
    const motion = gsap.timeline({paused: true, defaults: {ease: 'power2.inOut'}})
      .to(rightArrow, {x: 24, duration: .24}, 0)
      .to(letters, {x: 34, duration: .23, stagger: {each: .025, from: 'end'}}, .04)
      .to(leftWindow, {opacity: 1, duration: .01}, .19)
      .to(leftArrow, {x: 0, duration: .24}, .2);
    const enter = () => { motion.play(); sweep.restart(); };
    const leave = () => motion.reverse();
    reviewLink.addEventListener('pointerenter', enter);
    reviewLink.addEventListener('pointerleave', leave);
    reviewLink.addEventListener('pointerup', event => { if (event.pointerType === 'touch') leave(); });
    reviewLink.addEventListener('pointercancel', leave);
    reviewLink.addEventListener('focus', enter);
    reviewLink.addEventListener('blur', leave);
  }
  if (window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  if (window.ScrollTrigger) {
    gsap.utils.toArray('.ct-inquiry .ct-reveal').forEach((element) => {
      gsap.from(element, {opacity: 0, y: 55, duration: 1.05, ease: 'power3.out', scrollTrigger: {trigger: element, start: 'top 86%', toggleActions: 'play none none reverse'}});
    });
    gsap.from('.ct-outro p', {opacity: 0, y: 45, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: '.ct-outro', start: 'top 75%', toggleActions: 'play none none reverse'}});
  }
})();
