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


// projects slider + filters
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
    var active = { domain: 'all', area: 'all' };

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
            b.setAttribute('aria-label', 'Go to project ' + (i + 1));
            b.addEventListener('click', function(){
                track.scrollTo({ left: c.offsetLeft - 4, behavior: 'smooth' });
            });
            dotsBox.appendChild(b);
        });
        updateDots();
    }

    function applyFilters(){
        var shown = 0;
        cards.forEach(function(card){
            var okD = active.domain === 'all' || card.dataset.domain.split(' ').indexOf(active.domain) > -1;
            var okA = active.area === 'all' || card.dataset.area.split(' ').indexOf(active.area) > -1;
            var ok = okD && okA;
            card.classList.toggle('hide', !ok);
            if(ok) shown++;
        });
        empty.style.display = shown === 0 ? 'block' : 'none';
        track.scrollLeft = 0;
        buildDots();
    }

    section.querySelectorAll('.pj-row').forEach(function(row){
        row.addEventListener('click', function(e){
            if(e.target.tagName !== 'BUTTON') return;
            row.querySelectorAll('button').forEach(function(b){ b.classList.remove('active'); });
            e.target.classList.add('active');
            active[row.dataset.group] = e.target.dataset.filter;
            applyFilters();
        });
    });

    prev.addEventListener('click', function(){ track.scrollBy({ left: -stepSize(), behavior: 'smooth' }); });
    next.addEventListener('click', function(){ track.scrollBy({ left: stepSize(), behavior: 'smooth' }); });
    track.addEventListener('scroll', updateDots, { passive: true });
    window.addEventListener('resize', buildDots);
    window.addEventListener('load', buildDots);
    buildDots();
})();



// experience & skills categories
(function(){
    var sec = document.querySelector('.xp');
    if(!sec) return;

    var cards = [].slice.call(sec.querySelectorAll('.xp-card'));
    var btns = sec.querySelectorAll('.xp-cats button');
    var crumb = sec.querySelector('#xpCrumb');

    function show(cat, label){
        cards.forEach(function(c){
            c.classList.toggle('hide', !(cat === 'all' || c.dataset.cat === cat));
        });
        crumb.textContent = label;
    }

    btns.forEach(function(b){
        b.addEventListener('click', function(){
            btns.forEach(function(x){ x.classList.remove('active'); });
            b.classList.add('active');
            show(b.dataset.cat, b.textContent);
        });
    });

    sec.querySelectorAll('.xp-toggle').forEach(function(t){
        t.addEventListener('click', function(){
            var open = t.closest('.xp-card').classList.toggle('open');
            t.textContent = open ? 'Hide details' : 'Show details';
        });
    });

    show('experience', 'Work Experience');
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