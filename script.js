$(document).ready(function(){
    $(window).scroll(function(){
        // sticky navbar on scroll script
        if(this.scrollY > 20){
            $('.navbar').addClass("sticky");
        }else{
            $('.navbar').removeClass("sticky");
        }
        
        // scroll-up button show/hide script
        if(this.scrollY > 500){
            $('.scroll-up-button').addClass("show");
        }else{
            $('.scroll-up-button').removeClass("show");
        }
    });

    // slide-up script
    $('.scroll-up-button').click(function(){
        $('html').animate({scrollTop: 0});
        // removing smooth scroll on slide-up button click
        $('html').css("scrollBehavior", "auto");
    });

    $('.navbar .menu li a').click(function(){
        // applying again smooth scroll on menu items click
        $('html').css("scrollBehavior", "smooth");
    });

    // toggle menu/navbar script
    $('.menu-button').click(function(){
        $('.navbar .menu').toggleClass("active");
        $('.menu-button i').toggleClass("active");
    });

    // typing text animation script
    var typed = new Typed(".typing", {
        strings: ["Data Analyst", "Reporting Analyst", "Insights Analyst"],
        typeSpeed: 100,
        backSpeed: 60,
        loop: true
    });

    var typed = new Typed(".typing-2", {
        strings: ["Data Analyst", "Reporting Analyst", "Insights Analyst"],
        typeSpeed: 100,
        backSpeed: 60,
        loop: true
    });

    // owl carousel script
    $('.carousel').owlCarousel({
        margin: 20,
        loop: true,
        autoplay: true,
        autoplayTimeout: 2000,
        autoplayHoverPause: true,
        responsive: {
            0:{
                items: 1,
                nav: false
            },
            600:{
                items: 2,
                nav: false
            },
            1000:{
                items: 3,
                nav: false
            }
        }
    });
});


// projects & certifications: slider + filters
(function(){
    var section = document.querySelector('.projects');
    if(!section) return;

    var track = section.querySelector('.pj-track');
    var inner = section.querySelector('.pj-inner');
    var cards = [].slice.call(section.querySelectorAll('.pj-card'));
    var dotsBox = section.querySelector('.pj-dots');
    var prev = section.querySelector('.pj-prev');
    var next = section.querySelector('.pj-next');
    var empty = section.querySelector('.pj-empty');
    var groups = [].slice.call(section.querySelectorAll('[data-group]'));
    var strips = [].slice.call(section.querySelectorAll('.pc-strip'));
    var countEl = section.querySelector('#pcCount');
    var clearBtn = section.querySelector('#pcClear');
    var toggleBtn = section.querySelector('#pcFilterToggle');
    var filterBox = section.querySelector('#pcFilters');
    var activeN = section.querySelector('#pcActiveN');
    var state = { type: 'project', domain: 'all', area: 'all', tools: 'all' };

    function has(card, g, v){
        if(v === 'all') return true;
        return (card.dataset[g] || '').split(' ').indexOf(v) > -1;
    }

    function matches(card, skip){
        return Object.keys(state).every(function(g){
            return g === skip || has(card, g, state[g]);
        });
    }

    function visibleCards(){
        return cards.filter(function(c){ return !c.classList.contains('hide'); });
    }

    function stepSize(){
        var c = visibleCards()[0];
        var gap = parseInt(getComputedStyle(inner).columnGap) || 24;
        return c ? c.offsetWidth + gap : 300;
    }

    function updateDots(){
        var vis = visibleCards();
        var maxScroll = track.scrollWidth - track.clientWidth;
        var best = 0, bestDist = Infinity;
        if(track.scrollLeft >= maxScroll - 2){
            best = vis.length - 1;
        }else{
            vis.forEach(function(c, i){
                var d = Math.abs(c.offsetLeft - track.scrollLeft);
                if(d < bestDist){ bestDist = d; best = i; }
            });
        }
        [].forEach.call(dotsBox.children, function(b, i){
            b.classList.toggle('active', i === best);
        });
    }

    function buildDots(){
        dotsBox.innerHTML = '';
        var overflow = track.scrollWidth > track.clientWidth + 2;
        dotsBox.style.display = overflow ? 'flex' : 'none';
        prev.style.display = overflow ? 'flex' : 'none';
        next.style.display = overflow ? 'flex' : 'none';
        if(!overflow) return;

        visibleCards().forEach(function(c, i){
            var b = document.createElement('button');
            b.setAttribute('aria-label', 'Go to item ' + (i + 1));
            b.addEventListener('click', function(){
                track.scrollTo({ left: c.offsetLeft - 4, behavior: 'smooth' });
            });
            dotsBox.appendChild(b);
        });
        updateDots();
    }

    // filter strips: show arrows only when more options are off-screen
    function updateStrips(){
        strips.forEach(function(s){
            var row = s.querySelector('.pj-row');
            s.classList.toggle('can-left', row.scrollLeft > 4);
            s.classList.toggle('can-right', row.scrollLeft < row.scrollWidth - row.clientWidth - 4);
        });
    }

    function updateOptions(){
        groups.forEach(function(el){
            var g = el.dataset.group;
            var anyShown = false;
            el.querySelectorAll('button').forEach(function(b){
                var v = b.dataset.filter;
                var n = cards.filter(function(c){ return matches(c, g) && has(c, g, v); }).length;
                if(g === 'type'){
                    b.querySelector('.pc-n').textContent = '(' + n + ')';
                }else{
                    b.hidden = n === 0 && state[g] !== v;
                    if(!b.hidden) anyShown = true;
                }
            });
            if(g !== 'type') el.closest('.pc-group').hidden = !anyShown;
        });
        updateStrips();
    }

    function applyFilters(){
        var shown = 0;
        cards.forEach(function(c){
            var ok = matches(c);
            c.classList.toggle('hide', !ok);
            if(ok) shown++;
        });
        empty.style.display = shown === 0 ? 'block' : 'none';
        countEl.textContent = 'Showing ' + shown + ' ' + (state.type === 'project' ? 'projects' : 'certificates');

        var n = ['domain', 'area', 'tools'].filter(function(g){ return state[g] !== 'all'; }).length;
        clearBtn.hidden = n === 0;
        activeN.textContent = n ? '(' + n + ' active)' : '';

        track.scrollLeft = 0;
        updateOptions();
        buildDots();
    }

    strips.forEach(function(s){
        var row = s.querySelector('.pj-row');
        s.querySelector('.pc-left').addEventListener('click', function(){
            row.scrollBy({ left: -row.clientWidth * 0.7, behavior: 'smooth' });
        });
        s.querySelector('.pc-right').addEventListener('click', function(){
            row.scrollBy({ left: row.clientWidth * 0.7, behavior: 'smooth' });
        });
        row.addEventListener('scroll', updateStrips, { passive: true });
    });

    groups.forEach(function(el){
        el.addEventListener('click', function(e){
            var b = e.target.closest('button');
            if(!b || !el.contains(b)) return;
            var g = el.dataset.group;
            var v = b.dataset.filter;
            var already = state[g] === v;
            if(g === 'type' && already) return;

            el.querySelectorAll('button').forEach(function(x){ x.classList.remove('active'); });
            if(g !== 'type' && already){
                state[g] = 'all';
            }else{
                state[g] = v;
                b.classList.add('active');
            }
            applyFilters();
        });
    });

    clearBtn.addEventListener('click', function(){
        ['domain', 'area', 'tools'].forEach(function(g){
            state[g] = 'all';
            section.querySelectorAll('[data-group="' + g + '"] button').forEach(function(x){
                x.classList.remove('active');
            });
        });
        applyFilters();
    });

    toggleBtn.addEventListener('click', function(){
        filterBox.classList.toggle('open');
        updateStrips();
    });

    prev.addEventListener('click', function(){ track.scrollBy({ left: -stepSize(), behavior: 'smooth' }); });
    next.addEventListener('click', function(){ track.scrollBy({ left: stepSize(), behavior: 'smooth' }); });
    track.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', function(){ buildDots(); updateStrips(); });
    window.addEventListener('load', function(){ buildDots(); updateStrips(); });

    applyFilters();
})();


// experience & skills categories
(function(){
    var sec = document.querySelector('.xp');
    if(!sec) return;

    var cards = [].slice.call(sec.querySelectorAll('.xp-card'));
    var btns = [].slice.call(sec.querySelectorAll('.xp-cats button'));
    var crumb = sec.querySelector('#xpCrumb');

    function show(cat, label){
        cards.forEach(function(c){
            var ok = (cat === 'all' || c.dataset.cat === cat);
            c.classList.toggle('hide', !ok);
            c.style.display = ok ? '' : 'none';
        });
        if(crumb) crumb.textContent = label;
    }

    btns.forEach(function(b){
        b.addEventListener('click', function(){
            btns.forEach(function(x){ x.classList.remove('active'); });
            b.classList.add('active');
            show(b.dataset.cat, b.textContent.trim());
        });
    });

    sec.querySelectorAll('.xp-toggle').forEach(function(t){
        t.addEventListener('click', function(){
            var open = t.closest('.xp-card').classList.toggle('open');
            t.textContent = open ? 'Hide details' : 'Show details';
        });
    });

    var first = sec.querySelector('.xp-cats button.active') || btns[0];
    if(first) show(first.dataset.cat, first.textContent.trim());
})();


// blogs & videos slider
(function(){
    var sec = document.querySelector('.bl');
    if(!sec) return;

    var track = sec.querySelector('.bl-track');
    var dotsBox = sec.querySelector('.bl-dots');
    var prev = sec.querySelector('.bl-prev');
    var next = sec.querySelector('.bl-next');

    function gap(){ return parseInt(getComputedStyle(track).columnGap) || 22; }
    function pageSize(){ return track.clientWidth + gap(); }
    function pageCount(){ return Math.max(1, Math.ceil((track.scrollWidth + gap()) / pageSize() - 0.05)); }

    function updateDots(){
        var idx = Math.round(track.scrollLeft / pageSize());
        [].forEach.call(dotsBox.children, function(b, i){
            b.classList.toggle('active', i === idx);
        });
    }

    function build(){
        dotsBox.innerHTML = '';
        var n = pageCount();
        var show = n > 1;
        dotsBox.style.display = show ? 'flex' : 'none';
        prev.style.display = show ? 'flex' : 'none';
        next.style.display = show ? 'flex' : 'none';
        if(!show) return;

        for(var i = 0; i < n; i++){
            (function(i){
                var b = document.createElement('button');
                b.setAttribute('aria-label', 'Go to page ' + (i + 1));
                b.addEventListener('click', function(){
                    track.scrollTo({ left: i * pageSize(), behavior: 'smooth' });
                });
                dotsBox.appendChild(b);
            })(i);
        }
        updateDots();
    }

    prev.addEventListener('click', function(){ track.scrollBy({ left: -pageSize(), behavior: 'smooth' }); });
    next.addEventListener('click', function(){ track.scrollBy({ left: pageSize(), behavior: 'smooth' }); });
    track.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', build);
    window.addEventListener('load', build);
    build();
})();


// mix YouTube and Medium cards: video, article, article, video on every page of four
(function(){
    var track = document.querySelector('.bl .bl-track');
    if(!track) return;

    var cards = [].slice.call(track.querySelectorAll('.bl-card'));
    var videos = cards.filter(function(c){ return c.href.indexOf('youtube.com') > -1; });
    var posts = cards.filter(function(c){ return c.href.indexOf('youtube.com') === -1; });

    var pattern = ['v', 'a', 'a', 'v'];
    var order = [];
    var i = 0;

    while(videos.length || posts.length){
        var want = pattern[i % pattern.length];
        var next = (want === 'v' ? videos : posts).shift() || (want === 'v' ? posts : videos).shift();
        if(next) order.push(next);
        i++;
    }

    order.forEach(function(c){ track.appendChild(c); });
})();

(function(){
  function n(f){
    var el=document.querySelector('.pc-cats [data-filter="'+f+'"] .pc-n');
    return el?parseInt(el.textContent.replace(/\D/g,''),10):null;
  }
  var p=n('project'), c=n('certificate');
  if(p!==null) document.getElementById('stProj').textContent=p;
  if(c!==null) document.getElementById('stCert').textContent=c;
})();

// hero featured stack: click a back card to bring it forward, auto-rotate
(function(){
    var stack = document.querySelector('.feat');
    if(!stack) return;
    var cards = [].slice.call(stack.querySelectorAll('.feat-card'));
    var paused = false;

    function place(){ cards.forEach(function(c, i){ c.dataset.pos = i; }); }

    cards.forEach(function(c){
        c.addEventListener('click', function(e){
            if(c.dataset.pos === '0') return;
            e.preventDefault();
            cards.unshift(cards.splice(cards.indexOf(c), 1)[0]);
            place();
        });
    });

    stack.addEventListener('mouseenter', function(){ paused = true; });
    stack.addEventListener('mouseleave', function(){ paused = false; });

    setInterval(function(){
        if(paused) return;
        cards.push(cards.shift());
        place();
    }, 6000);

    place();
})();

// organisations bar: duplicate items for the mobile scroll
(function(){
    var ul = document.querySelector('.home .orgs ul');
    if(!ul) return;
    [].slice.call(ul.children).forEach(function(li){
        var c = li.cloneNode(true);
        c.classList.add('clone');
        c.setAttribute('aria-hidden', 'true');
        ul.appendChild(c);
    });
})();