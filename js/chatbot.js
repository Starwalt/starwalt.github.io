(() => {
  'use strict';
  const ready = (fn) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();

  ready(() => {
    if (document.getElementById('starwalt-chat-launcher')) return;

    const launcher = document.createElement('button');
    launcher.id = 'starwalt-chat-launcher';
    launcher.className = 'starwalt-chat-launcher';
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Open STARWALT Support');
    launcher.setAttribute('aria-expanded', 'false');
    launcher.setAttribute('aria-controls', 'starwalt-chat-panel');
    launcher.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 6a1.25 1.25 0 1 0 0 2.5A1.25 1.25 0 0 0 7 9Zm5 0a1.25 1.25 0 1 0 0 2.5A1.25 1.25 0 0 0 12 9Zm5 0a1.25 1.25 0 1 0 0 2.5A1.25 1.25 0 0 0 17 9Z"/></svg><span class="starwalt-chat-badge" hidden>1</span>';

    const panel = document.createElement('section');
    panel.id = 'starwalt-chat-panel';
    panel.className = 'starwalt-chat-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', 'STARWALT Support Chat');
    panel.innerHTML =
      '<header class="starwalt-chat-header">' +
        '<div class="starwalt-chat-avatar" aria-hidden="true">SW</div>' +
        '<div class="starwalt-chat-title"><strong>STARWALT Support</strong><span>Support guide · based on published information</span></div>' +
        '<button type="button" data-chat-clear aria-label="Clear conversation" title="Clear conversation">↻</button>' +
        '<button type="button" data-chat-close aria-label="Close assistant" title="Close">×</button>' +
      '</header>' +
      '<div class="starwalt-chat-messages" data-chat-messages aria-live="polite" aria-relevant="additions"></div>' +
      '<div class="starwalt-chat-quick" data-chat-quick aria-label="Suggested questions"></div>' +
      '<form class="starwalt-chat-form" data-chat-form>' +
        '<input data-chat-input type="text" maxlength="300" autocomplete="off" placeholder="Ask about maintenance, website issues or Academy…" aria-label="Message STARWALT Support">' +
        '<button type="submit" aria-label="Send message">➤</button>' +
        '<p class="starwalt-chat-privacy">This chat is kept in this page session. Nothing is sent to STARWALT unless you choose WhatsApp. Don’t share passwords, OTPs or payment details.</p>' +
      '</form>';

    document.body.append(launcher, panel);

    const messages = panel.querySelector('[data-chat-messages]');
    const quick = panel.querySelector('[data-chat-quick]');
    const form = panel.querySelector('[data-chat-form]');
    const input = panel.querySelector('[data-chat-input]');
    const badge = launcher.querySelector('.starwalt-chat-badge');
    let busy = false;
    let greeted = false;

    const quickItems = [
      ['Website maintenance', 'What does website maintenance cover?'],
      ['Request a change', 'How do I request a website change?'],
      ['Site down / hosting', 'My website is down or has a hosting problem'],
      ['Academy questions', 'What Academy courses are listed?'],
      ['Talk to support', 'I want to contact support']
    ];

    const time = () => new Intl.DateTimeFormat('en-IN', {hour: 'numeric', minute: '2-digit'}).format(new Date());

    const addMessage = (role, text, links) => {
      const row = document.createElement('div');
      row.className = 'starwalt-chat-message ' + role;
      const bubble = document.createElement('div');
      bubble.className = 'starwalt-chat-bubble';
      const copy = document.createElement('span');
      copy.textContent = text;
      bubble.append(copy);

      if (links && links.length) {
        const actions = document.createElement('div');
        actions.className = 'starwalt-chat-links';
        links.forEach((item) => {
          const action = document.createElement('a');
          action.textContent = item.label;
          action.href = item.href;
          if (item.external) {
            action.target = '_blank';
            action.rel = 'noopener';
          }
          action.addEventListener('click', () => {
            if (item.href.startsWith('#')) closeChat();
            track('chat_action', item.label);
          });
          actions.append(action);
        });
        bubble.append(actions);
      }

      const stamp = document.createElement('small');
      stamp.className = 'starwalt-chat-time';
      stamp.textContent = time();
      bubble.append(stamp);
      row.append(bubble);
      messages.append(row);
      messages.scrollTop = messages.scrollHeight;
    };

    const showTyping = () => {
      const row = document.createElement('div');
      row.className = 'starwalt-chat-message';
      row.dataset.typing = 'true';
      row.innerHTML = '<div class="starwalt-chat-typing" aria-label="Assistant is typing"><i></i><i></i><i></i></div>';
      messages.append(row);
      messages.scrollTop = messages.scrollHeight;
      return row;
    };

    const whatsapp = (text) => 'https://wa.me/918668098213?text=' + encodeURIComponent(text);

    const replyFor = (raw) => {
      const q = raw.toLowerCase();
      const contactLinks = [
        {label:'Call +91 86680 98213',href:'tel:+918668098213'},
        {label:'WhatsApp Support',href:whatsapp('Hello STARWALT Support, I need help with a website or Academy question.'),external:true},
        {label:'Contact section',href:'#contact'}
      ];
      const routeToHuman = (reason) => ({
        text: reason + ' Please contact the STARWALT team directly. I can’t confirm a response or resolution time. Don’t send passwords, OTPs, payment-card details, or private documents.',
        links: contactLinks
      });

      if (/\b(hello|hi|hey|vanakkam|வணக்கம்)\b/.test(q)) {
        return {text:'Hello! I can help with website maintenance, change requests, basic website issues, and general Academy information. For urgent or sensitive matters, contact the team directly. Please don’t share passwords, OTPs, or payment details here.',links:[{label:'Website maintenance',href:'#services'},{label:'Contact support',href:whatsapp('Hello STARWALT Support, I need help.'),external:true}]};
      }

      if (/\b(complaint|complain|refund|billing|invoice|payment dispute|legal|lawyer|security|hacked|hack|breach|data leak|privacy|delete my data|personal data|account access|account ownership|urgent|emergency|angry)\b/.test(q)) {
        return routeToHuman('This request needs a person from STARWALT to review it.');
      }

      if (/\b(down|outage|not loading|won't load|cannot load|unavailable|site is down|website is down|server error|hosting issue|domain issue|dns|ssl error)\b/.test(q)) {
        return {text:'A site-down, hosting, or domain problem needs a person to investigate. Send the public website URL, the error you see, and when it began. Don’t send hosting passwords, OTPs, or account screenshots. I can’t diagnose the cause or promise a fix time.',links:contactLinks};
      }

      if (/\b(hours|business hours|working hours|response time|reply time|when will you reply|how soon|support time)\b/.test(q)) {
        return routeToHuman('The website lists business hours as Monday–Saturday, 9:00 AM–7:00 PM IST. It does not state a guaranteed response or resolution time.');
      }

      if (/\b(certificate|certification|missed class|missed classes|recording|recordings|course access|login|enrol|enroll|batch|schedule|class time|withdraw|withdrawal|attendance|course fee|academy fee)\b/.test(q)) {
        return routeToHuman('I don’t have approved details for this Academy or account-specific question.');
      }

      if (/\b(academy|course|courses|training|learn|java|backend|android|mobile|cloud|artificial intelligence|\bai\b)\b/.test(q)) {
        return {text:'The STARWALT website lists learning in web development, Java and backend fundamentals, Android and mobile-app basics, cloud, AI tools, and digital skills. I don’t have confirmed schedules, access, certificate, fee, or missed-class details; please ask the team about those.',links:[{label:'View Training',href:'#training'},{label:'Ask STARWALT',href:whatsapp('Hello STARWALT Support, I have a question about STARWALT Academy.'),external:true}]};
      }

      if (/\b(maintenance|maintain|support|content update|performance check|technical support)\b/.test(q)) {
        return {text:'The website says maintenance can cover content updates, performance checks, and ongoing technical support. Exact scope needs confirmation. For a change request, include the public website URL, page, and requested change. Never send passwords or OTPs.',links:[{label:'Maintenance services',href:'#services'},{label:'Request support',href:whatsapp('Hello STARWALT Support, I have a website maintenance question.'),external:true}]};
      }

      if (/\b(change|edit|update|replace|add|remove|fix|modify|new page|photo|image|text|content)\b/.test(q)) {
        return {text:'To request a website change, share the public website URL, the page or section, and the exact change you want. The team will confirm the scope; this chat can’t promise a completion date. Don’t share passwords or OTPs.',links:[{label:'Request a change',href:whatsapp('Hello STARWALT Support, I would like to request a website change. Website URL: ___. Page/section: ___. Requested change: ___.'),external:true},{label:'Contact section',href:'#contact'}]};
      }

      if (/\b(website|webpage|page|form|contact form|broken link|mobile layout|display)\b/.test(q)) {
        return {text:'I can help with general website questions. For a specific issue, send the public page URL, what you expected, and what happened. If the site is unavailable or the issue is urgent, contact the team directly. Don’t send login details.',links:[{label:'Contact support',href:whatsapp('Hello STARWALT Support, I have a website issue. Public page URL: ___. What I see: ___.'),external:true},{label:'Contact section',href:'#contact'}]};
      }

      if (/\b(human|person|call|contact|whatsapp|phone|agent)\b/.test(q)) {
        return {text:'You can contact the STARWALT team by phone or WhatsApp. Please share only the information needed to explain your question.',links:contactLinks};
      }

      return {text:'I don’t have a confirmed answer for that. Please contact the STARWALT team and include the public page URL and a short description. For complaints, billing, privacy, security, outages, or urgent issues, contact a person directly. Don’t share passwords, OTPs, or payment details.',links:contactLinks};
    };

    const send = (text) => {
      const clean = text.trim().slice(0, 300);
      if (!clean || busy) return;
      busy = true;
      input.value = '';
      addMessage('user', clean);
      const typing = showTyping();
      const answer = replyFor(clean);
      window.setTimeout(() => {
        typing.remove();
        addMessage('assistant', answer.text, answer.links);
        busy = false;
        input.focus();
      }, 480);
      track('chat_message', 'visitor_message');
    };

    const renderQuick = () => {
      quick.replaceChildren();
      quickItems.forEach(([label, message]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => send(message));
        quick.append(button);
      });
    };

    const greet = () => {
      if (greeted) return;
      greeted = true;
      addMessage('assistant', 'Hello! I’m the STARWALT Support Guide. What do you need help with?', [
        {label:'Website maintenance',href:'#services'},
        {label:'Contact support',href:whatsapp('Hello STARWALT Support, I need help.'),external:true}
      ]);
    };

    const openChat = () => {
      panel.hidden = false;
      panel.classList.remove('is-opening');
      void panel.offsetWidth;
      panel.classList.add('is-opening');
      launcher.setAttribute('aria-expanded', 'true');
      badge.hidden = true;
      greet();
      window.setTimeout(() => input.focus(), 120);
      track('chat_open', 'launcher');
    };

    function closeChat() {
      panel.hidden = true;
      launcher.setAttribute('aria-expanded', 'false');
      launcher.focus();
    }

    const clearChat = () => {
      messages.replaceChildren();
      greeted = false;
      greet();
      input.focus();
      track('chat_clear', 'header');
    };

    const track = (eventName, label) => {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, {event_category:'starwalt_support_chat', event_label:label});
    };

    launcher.addEventListener('click', () => panel.hidden ? openChat() : closeChat());
    panel.querySelector('[data-chat-close]').addEventListener('click', closeChat);
    panel.querySelector('[data-chat-clear]').addEventListener('click', clearChat);
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      send(input.value);
    });

    panel.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeChat();
      }
    }, true);

    renderQuick();
    window.setTimeout(() => {
      if (panel.hidden) badge.hidden = false;
    }, 4500);
  });
})();

/* Voice, spoken replies and transcript tools */
(() => {
  'use strict';
  const ready = (fn) => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn();
  ready(() => {
    const panel = document.getElementById('starwalt-chat-panel');
    if (!panel || panel.dataset.enhanced === 'true') return;
    panel.dataset.enhanced = 'true';

    const messages = panel.querySelector('[data-chat-messages]');
    const quick = panel.querySelector('[data-chat-quick]');
    const form = panel.querySelector('[data-chat-form]');
    const input = panel.querySelector('[data-chat-input]');
    const privacy = panel.querySelector('.starwalt-chat-privacy');
    if (!messages || !quick || !form || !input) return;

    let speechEnabled = false;
    let recognition = null;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    const transcript = () => [...messages.querySelectorAll('.starwalt-chat-message')].map((row) => {
      const copy = row.querySelector('.starwalt-chat-bubble > span');
      if (!copy) return '';
      const role = row.classList.contains('user') ? 'Visitor' : 'STARWALT Support';
      return role + ': ' + copy.textContent.trim();
    }).filter(Boolean).join('\n\n');

    const feedback = (button, temporary, original) => {
      button.textContent = temporary;
      window.setTimeout(() => { button.textContent = original; }, 1600);
    };

    const copyTranscript = async (button) => {
      const text = transcript();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        feedback(button, 'Chat copied', 'Copy chat');
      } catch {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.append(area);
        area.select();
        document.execCommand('copy');
        area.remove();
        feedback(button, 'Chat copied', 'Copy chat');
      }
    };

    const downloadTranscript = (button) => {
      const text = transcript();
      if (!text) return;
      const heading = 'STARWALT SUPPORT CONVERSATION\nSaved: ' + new Date().toLocaleString('en-IN') + '\n\n';
      const blob = new Blob([heading + text], {type:'text/plain'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'starwalt-support-conversation.txt';
      link.click();
      URL.revokeObjectURL(url);
      feedback(button, 'Chat saved', 'Save chat');
    };

    const createQuickTool = (label, action, title) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'starwalt-chat-tool';
      button.textContent = label;
      if (title) button.title = title;
      button.addEventListener('click', () => action(button));
      return button;
    };

    const copyButton = createQuickTool('Copy chat', copyTranscript, 'Copy this conversation');
    const saveButton = createQuickTool('Save chat', downloadTranscript, 'Download this conversation');
    const speakButton = createQuickTool('Read replies', (button) => {
      speechEnabled = !speechEnabled;
      button.classList.toggle('is-active', speechEnabled);
      button.setAttribute('aria-pressed', String(speechEnabled));
      button.textContent = speechEnabled ? 'Stop reading' : 'Read replies';
      if (!speechEnabled && 'speechSynthesis' in window) window.speechSynthesis.cancel();
    }, 'Read assistant replies aloud');
    speakButton.setAttribute('aria-pressed', 'false');

    quick.prepend(speakButton, saveButton, copyButton);

    if ('speechSynthesis' in window) {
      new MutationObserver((changes) => {
        if (!speechEnabled) return;
        changes.forEach((change) => {
          change.addedNodes.forEach((node) => {
            if (!(node instanceof HTMLElement) || !node.classList.contains('assistant')) return;
            const text = node.querySelector('.starwalt-chat-bubble > span')?.textContent.trim();
            if (!text) return;
            window.speechSynthesis.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = /[\u0B80-\u0BFF]/.test(text) ? 'ta-IN' : 'en-IN';
            utterance.rate = .96;
            window.speechSynthesis.speak(utterance);
          });
        });
      }).observe(messages, {childList:true});
    } else {
      speakButton.hidden = true;
    }

    if (Recognition) {
      const voiceButton = document.createElement('button');
      voiceButton.type = 'button';
      voiceButton.className = 'starwalt-chat-voice';
      voiceButton.setAttribute('aria-label', 'Speak your message');
      voiceButton.title = 'Speak your message';
      voiceButton.textContent = '🎙';
      form.insertBefore(voiceButton, form.querySelector('button[type="submit"]'));

      recognition = new Recognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      voiceButton.addEventListener('click', () => {
        try {
          recognition.start();
          voiceButton.classList.add('is-listening');
          voiceButton.textContent = '●';
          voiceButton.setAttribute('aria-label', 'Listening');
        } catch {
          recognition.stop();
        }
      });

      recognition.addEventListener('result', (event) => {
        input.value = event.results[0][0].transcript;
        input.focus();
      });
      const stopListening = () => {
        voiceButton.classList.remove('is-listening');
        voiceButton.textContent = '🎙';
        voiceButton.setAttribute('aria-label', 'Speak your message');
      };
      recognition.addEventListener('end', stopListening);
      recognition.addEventListener('error', stopListening);

      if (privacy) privacy.textContent += ' Voice recognition is handled by your browser or device.';
    }

    panel.querySelector('[data-chat-close]')?.addEventListener('click', () => {
      if (recognition) {
        try { recognition.stop(); } catch {}
      }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    });
  });
})();