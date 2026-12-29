jQuery(document).ready(function ($) {
    $(window).scroll(function () {
        if ($(this).scrollTop() > 40) {
            $('.header-section').addClass('sticky');
        } else {
            $('.header-section').removeClass('sticky');
        }
    });

    $('.midd-banner-slider').owlCarousel({
        loop: true,
        margin: 0,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            600: { items: 1 },
            1000: { items: 1 }
        }
    })
    if (!$('.midd-social-slider').hasClass('owl-loaded')) {
        $('.midd-social-slider').owlCarousel({
            loop: false,
            margin: 30,
            autoplay: true,
            autoplayTimeout: 5000,
            autoplayHoverPause: true,
            dots: true,
            nav: false,
            items: 3,
            responsiveClass: true,
            responsive: {
                0: { items: 1, dots: true },
                600: { items: 2, dots: true, },
                1200: { items: 3, }
            }
        });
    }

    $('.certifications-slider').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            600: { items: 3 },
            1000: { items: 4 }
        }
    })

    $('.opp-slider').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    })
    $('.OurPartner_slider').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: false,
        nav: true,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            600: { items: 2 },
            1000: { items: 4 }
        }
    })

    $('.industry-slider').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            600: { items: 1 },
            1000: { items: 1 }
        }
    })

    $('.Certificate_slide').owlCarousel({
        loop: false,
        margin: 50,
        autoplay: false,
        autoplayTimeout: 4000,
        autoplayHoverPause: true,
        dots: true,
        nav: true,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 2, margin: 20 },
            600: { items: 3, margin: 20 },
            991: { items: 4, nav: false, margin: 30 },
            1200: { items: 6 }
        }
    })

     $('.certificate-grid-slider').owlCarousel({
        loop: false,
        margin: 12,
        autoplay: false,
        dots: false,
        nav: true,
        items: 5,
        responsiveClass: true,
        responsive: {
            0: { items: 2 },
            520: { items: 3},
            767: { items: 3 },
            991: { items: 4},
            1200: { items: 5 }
        }
    })

    $(document).ready(function () {
        $(".st-word").each(function () {
            var elText,
                openSpan = '<span class="first-word">',
                closeSpan = '</span>';
            elText = $(this).text().split(" ");
            elText.unshift(openSpan);
            elText.splice(2, 0, closeSpan);
            elText = elText.join(" ");
            $(this).html(elText);
        });

        if (window.location.href.indexOf("/authorized-partners") > -1) {
            $(".sgpb-popup-builder-content-html .wpcf7-form").addClass("myforms");
            $(".sgpb-popup-builder-content-html .cf7mls_current_fs>div").removeClass("myforms");
            $(".myforms label").css('display', 'block');
            $(".myforms input").removeAttr("placeholder");
            $(".wpcf7-form .fieldset-cf7mls .cf7mls-btns").css("margin-left", "-60px");
        }
        $('.wpcf7-countrytext').attr('readonly', 'readonly');

        document.addEventListener('wpcf7submit', function (event) {
            var FirstnameField = document.querySelector('input[name="FirstName"]');
            var FirstnameValue = FirstnameField.value.trim();
            var LastnameField = document.querySelector('input[name="LastName"]');
            var LastnameValue = LastnameField.value.trim();
            var pattern = /^[A-Za-z\s'-]+$/;
            if (FirstnameValue != '' && !pattern.test(FirstnameValue)) {
                var errorMessage = document.createElement('span');
                errorMessage.textContent = 'Please enter a valid name.';
                errorMessage.classList.add('wpcf7-not-valid-tip');
                errorMessage.setAttribute('aria-hidden', 'true');
                FirstnameField.parentNode.insertBefore(errorMessage, FirstnameField.nextSibling);
                event.preventDefault();
            }
            if (LastnameValue != '' && !pattern.test(LastnameValue)) {
                var errorMessage = document.createElement('span');
                errorMessage.textContent = 'Please enter a valid name.';
                errorMessage.classList.add('wpcf7-not-valid-tip');
                errorMessage.setAttribute('aria-hidden', 'true');
                LastnameField.parentNode.insertBefore(errorMessage, LastnameField.nextSibling);
                event.preventDefault();
            }
        }, false);
        var width = $(window).width();
        if (width <= 768) {
            $(".page-template-trainer-template .esteemed-partners-cnt h2").css("line-height", "normal");
        }
    });

    $(document).ready(function () {
        function scrollToSectionWithPadding(sectionId, padding) {
            var section = $(sectionId);
            if (section.length) {
                $('html, body').animate({
                    scrollTop: section.offset().top - padding
                }, 'fast');
            }
        }
        $('body').on('click', '.indextabs a', function () {
            var targetSectionId = $(this).attr('href');
            scrollToSectionWithPadding(targetSectionId, 100);
        });
    });

    jQuery(document).on('gform_post_render', function (e, form_id) {
        if (jQuery('div.gfield_validation_message').length > 0) {
            $(".gfield .gfield_validation_message").css("color", "red");
        }
    });

    $(function () {
        var owl = $(".tmlinkedin .owl-carousel");
        owl.owlCarousel({
            items: 2,
            margin: 20,
            loop: false,
            nav: true,
            responsive: {
                0: { items: 1, margin: 10 },
                768: { items: 2, margin: 20 },
                1024: { items: 2, margin: 20 },
                1200: { items: 3, margin: 20, },
                1400: { items: 3, margin: 20 },
                1600: { items: 3, margin: 20 }
            }
        });
    });

    $(function () {
        var owl = $(".h2_popular_certifications .owl-carousel");
        owl.owlCarousel({
            items: 2,
            margin: 20,
            loop: false,
            nav: true,
            responsive: {
                0: { items: 1, margin: 10 },
                768: { items: 2, margin: 20 },
                1024: { items: 3, margin: 20 },
                1200: { items: 4, margin: 20 },
                1400: { items: 4, margin: 20 },
                1600: { items: 5, margin: 20 }
            }
        });
    });

    $(function () {
        var owl = $(".h2_aicerts_lab .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 5 },
                1600: { items: 7, margin: 0 }
            }
        });
    });

    $(function () {
        var owl = $(".h2_partners_logo .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 2 , margin: 20},
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 7, margin: 20 }
            }
        });
    });

    $(function () {
        var owl = $(".eventsSpeakers .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: false,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 4, margin: 30 }
            }
        });
    });

    $(function () {
        var owl = $(".UpcomingEvents .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 10,
            loop: false,
            mouseDrag: false,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1024: { items: 3 },
                1200: { items: 3, margin: 10 }
            }
        });
    });

    $(function () {
        var owl = $(".UpcomingEvents1 .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 10,
            loop: false,
            mouseDrag: false,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1024: { items: 3 },
                1200: { items: 3, margin: 10 }
            }
        });
    });

    $(function () {
        var owl = $(".PastEventsHighlights .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 4, margin: 50 }
            }
        });
    });

    $(function () {
        var owl = $(".h2_learners .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 4 }
            }
        });
    });

    $(function () {
        var owl = $(".h2_why_ai_certs_slider .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 20,
            loop: false,
            nav: true,
            autoHeight: false,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1400: { items: 2 }
            },
        });
    });
    $(function () {
        var owl = $(".h2_blog_resource_grid .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 45,
            loop: false,
            nav: true,
            autoHeight: false,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1024: { items: 2 },
                1200: { items: 3 }
            },
        });
    });

    $(function () {
        var owl = $(".Training_Role .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 },
                1200: { items: 4 }
            }
        });
    });

    $(function () {
        var owl = $(".hot_certifications_content .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 5,
            loop: false,
            nav: true,
            autoHeight: false
        });
    });

    $('.testimonial-aicerts_slider').owlCarousel({
        loop: true,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: false,
        nav: true,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            600: { items: 1 },
            1000: { items: 1 }
        }
    })

    $(function () {
        var owl = $(".Top-Certi_slider");
        owl.owlCarousel({
            items: 2,
            margin: 20,
            loop: false,
            nav: false,
            responsive: {
                0: { items: 1, margin: 10 },
                480: { items: 2, margin: 10 },
                768: { items: 3, margin: 20 },
                1024: { items: 4, margin: 20 },
                1200: { items: 4, margin: 20 },
                1400: { items: 5, margin: 20 },
                1600: { items: 6, margin: 20 }
            }
        });
    });

    $(document).ready(function () {
        jQuery(document).ready(function ($) {
            $('.hasSubMenu').each(function () {
                var dataTarget = $(this).data('target');
                $(this).find('.subMenu').attr('id', dataTarget.substring(1)); // Remove the '#' from data-target value
            });
        });
        $(".multi-level-menu-wrapper").each(function (index, mlMenu) {
            var subMenuItems = $(mlMenu).find(".hasSubMenu");
            subMenuItems.each(function (i, subMenu) {
                $(subMenu).find(".trigger").on("click", function () {
                    var target = $(subMenu).attr("data-target");
                    $(target).addClass("active");
                });
            });
            $(".backTrigger").on("click", function () {
                var _backTrigger = this;
                $(_backTrigger).parent(".subMenu").removeClass("active");
            });
        });
        if ($('.backdrop').length === 0) {
            $('<div class="backdrop"></div>').appendTo('body');
        }
        $('.navbar-toggler').off('click').on('click', function () {
            $('.multi-level-menu-wrapper').toggleClass('active');
            $('.backdrop').toggleClass('active');
        });
        $('.backdrop').click(function () {
            $(this).removeClass('active');
            $('.multi-level-menu-wrapper').removeClass('active');
        });
        $('.gform_required_legend').insertAfter('.gform_footer').css("font-size", "12px").css("margin-top", "10px");
        $('#gform_2 .gform_required_legend').css("display", "none");
    });

    $(document).ready(function () {
        $(".dropdown-menu .menu-item-has-children .dropdown-menu").hover(
            function () {
                $(this).parent().addClass("active");
            }, function () {
                $(this).parent().removeClass("active");
            });
    });
    function careerdropdown(postid) {
        if (postid == 0) {
            jQuery(".Recommended_Certi .careerbox").removeClass('d-none');
            jQuery(".essential_certi .careerbox").removeClass('d-none');
            jQuery(".parallel_Certi .list-group-item").removeClass('d-none');
        } else {
            jQuery('.Recommended_Certi .careerbox').addClass('d-none');
            jQuery('.Recommended_Certi .careerbox.heading').removeClass('d-none');
            jQuery('.Recommended_Certi .careerbox.' + postid).removeClass('d-none');
            jQuery('.essential_certi .careerbox').addClass('d-none');
            jQuery('.essential_certi .careerbox.heading').removeClass('d-none');
            jQuery('.essential_certi .careerbox.' + postid).removeClass('d-none');
            jQuery('.parallel_Certi .list-group-item').addClass('d-none');
            jQuery('.parallel_Certi .list-group-item.' + postid).removeClass('d-none');
        }
        var count = $('.essential_certi .careerbox:not(.d-none)').length;
        if (count > 0) {
            jQuery('#postsContainer2').removeClass('d-none');
        }
        else {
            jQuery('#postsContainer2').addClass('d-none');
        }
        var countpara = $('.parallel_Certi .list-group-item:not(.d-none)').length;
        if (countpara > 0) {
            jQuery('#postsContainer3').removeClass('d-none');
        }
        else {
            jQuery('#postsContainer3').addClass('d-none');
        }
    }

    jQuery('document').ready(function () {
        var postid = jQuery(this).find(':selected').data('postid');
        careerdropdown(postid);
        jQuery('.viewall').click(function () {
            var postid = jQuery('#CareerPathsDropdown').find(':selected').data('postid');
            careerdropdown(postid);
        });
    });
    function highlightNthWord(selector, n) {
        jQuery(selector).each(function () {
            var text = jQuery(this).text();
            var words = text.split(' ');
            if (n <= words.length && n > 0) {
                words[n - 1] = '<span class="primary_color">' + words[n - 1] + '</span>';
                jQuery(this).html(words.join(' '));
            }
        });
    }

    $('.AIBlockchainExperts').owlCarousel({
        loop: false,
        margin: 60,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 },
            1200: { items: 4 }
        }
    })

    $('.SupportingCompanies').owlCarousel({
        loop: false,
        margin: 100,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 },
            1200: { items: 4 }
        }
    })

    $('.ExpertLeaders').owlCarousel({
        loop: false,
        margin: 60,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 },
            1200: { items: 4 }
        }
    })

    $('.tmv2-carousel').owlCarousel({
        loop: false,
        margin: 60,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            1200: { items: 1 }
        }
    })

    $('.tmv2-tm-small').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    })

    $('.tmvpost-carousel').owlCarousel({
        loop: true,
        margin: 15,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    });
    $(".btn-search-mobile").click(function () {
        $(".search-form").toggleClass("active");
        $(".btn-search-close").toggleClass("active");
    });
    $(".btn-search-close").click(function () {
        $(".search-form").removeClass("active");
        $(".btn-search-close").removeClass("active");
    });
    $('.pv1-carousel').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    });
    $('.abteam-carousel').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            1024: { items: 2 },
            1400: { items: 3 }
        }
    });

    $(function () {
        $(".monthtitle").on("click", function (e) {
            var relatedPopup = $(this).next(".prog-popovers");
            if (relatedPopup.hasClass("active")) {
                relatedPopup.removeClass("active");
            } else {
                $(".prog-popovers").removeClass("active");
                relatedPopup.addClass("active");
            }
            e.stopPropagation()
        });
        $(".closepopovers").on("click", function (e) {
            var closepop = $(this).parent(".prog-popovers");
            closepop.removeClass("active");
        });
        $(document).on("click", function (e) {
            if (!$(e.target).closest('.prog-popovers').length) {
                $(".prog-popovers").removeClass("active");
            }
        });
        $('.prog-popovers').click(function (event) {
            event.stopPropagation();
        });
    });

    $('.market_potential_slider .owl-carousel').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsive: {
            0: { items: 1, margin: 15 },
            768: { margin: 15, items: 2 }
        }
    });

    $('.testimonial_slider .owl-carousel').owlCarousel({
        items: 1,
        margin: 5,
        loop: true,
        slideBy: 1,
        nav: true,
        navText: [
            '<i class="fa-solid fa-arrow-left-long"></i></i>',
            '<i class="fa-solid fa-arrow-right-long"></i>'
        ]
    });

    $('.aim-slider .owl-carousel').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
    });

    $(function () {
        var owl = $(".tmlinkedin .owl-carousel");
        owl.owlCarousel({
            items: 1,
            margin: 40,
            loop: false,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1024: { items: 2 },
                1200: { items: 3, margin: 70 }
            }
        });
    });

    $(document).ready(function () {
        let sourceButton = $('.courses-template-tpl-certification-detail-V5 .cmndupbtnlink');
        if (sourceButton.length && sourceButton.attr('href')) {
            let url = sourceButton.attr('href');
            $('.getcertifiedbtn .btnbounce').attr('href', url);
        }
    });
    $(".our_certification_team_slider .owl-carousel").owlCarousel({
        items: 1,
        margin: 0,
        loop: true,
        slideBy: 1,
        responsive: {
            0: { items: 1, margin: 0 },
            768: { margin: 0, items: 1 }
        }
    });
    $(function () {
        var owl = $(".TeamAdvisors_Carousel");
        owl.owlCarousel({
            items: 1,
            margin: 10,
            loop: true,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1024: { items: 2, margin: 20 },
                1200: { items: 3, margin: 30 }
            }
        });
    });
    jQuery(document).ready(function ($) {
        function initPartnerCertificateSlider() {
            $('.partner_certificate_slide').owlCarousel({
                loop: false,
                margin: 50,
                autoplay: false,
                autoplayTimeout: 4000,
                autoplayHoverPause: true,
                dots: true,
                nav: true,
                items: 1,
                responsiveClass: true,
                responsive: {
                    0: { items: 2, margin: 20 },
                    600: { items: 3, margin: 20 },
                    991: { items: 4, nav: false, margin: 30 },
                    1200: { items: 4 }
                }
            })
        }
        initPartnerCertificateSlider();
        $(document).ajaxComplete(function () {
            $(".partner_certificate_slide").trigger('destroy.owl.carousel');
            $(".partner_certificate_slide").html($(".partner_certificate_slide").html());
            initPartnerCertificateSlider();
        });
    });
    $(".tenx_storys_slider .owl-carousel").owlCarousel({
        items: 1,
        margin: 0,
        loop: true,
        slideBy: 1,
        responsive: {
            0: { items: 1, margin: 0 },
            768: { margin: 0, items: 1 }
        }
    });

    $('.read-fullpublication').click(function (e) {
        e.preventDefault();
        $('.pub-summary').toggleClass('expand-pub-summary');
        var text = $(this).text();
        $(this).text(
            text == "Read Less" ? "Read Full" : "Read Less");
    });
    jQuery(document).ready(function ($) {
        "use strict";
        var owl = $('#AffiliateSuccess').owlCarousel({
            loop: true,
            center: true,
            nav: false,
            items: 3,
            margin: 0,
            autoplay: true,
            autoplayTimeout: 30000,
            autoplayHoverPause: true,
            autoplaySpeed: 1000,
            dots: true,
            smartSpeed: 450,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1170: { items: 3 }
            }
        });
        $('#prev').click(function () {
            owl.trigger('prev.owl.carousel');
        });
        $('#next').click(function () {
            owl.trigger('next.owl.carousel');
        });
    });
    jQuery(document).ready(function ($) {
        function loadBlogResults(page = 1, search = '') {
            $.ajax({
                url: ajax_object.ajax_url,
                type: 'POST',
                data: {
                    action: 'ajax_blog_search',
                    search: search,
                    paged: page,
                },
                beforeSend: function () {
                    $('#ajax-blog-results').html('<p>Loading...</p>');
                },
                success: function (response) {
                    $('#ajax-blog-results').html(response);
                }
            });
        }
        let blogSearchTimer;

        $('#search-input').on('input', function () {
            clearTimeout(blogSearchTimer);

            const search = $(this).val();

            blogSearchTimer = setTimeout(function () {
                loadBlogResults(1, search);
            }, 300); // debounce
        });
        
        $('#blog-search-form').on('submit', function (e) {
            e.preventDefault();
            let search = $('#search-input').val();
            loadBlogResults(1, search);
        });
        $(document).on('click', '.pagination a', function (e) {
            e.preventDefault();
            let href = $(this).attr('href');
            let pageMatch = href.match(/paged=(\d+)/);
            let page = pageMatch ? parseInt(pageMatch[1]) : 1;
            let search = $('#search-input').val();
            loadBlogResults(page, search);
        });
    });
    jQuery(document).ready(function ($) {
        function loadPressReleases(page = 1) {
            if (window.__TCC_PRESS__) {
                const data = window.__TCC_PRESS__.pages[page] || window.__TCC_PRESS__.pages[1];
                $('#press-release-results').html(data.posts);
                $('.ajax-pagination-wrap').html(data.pagination);
                if (window.AOS) { AOS.refresh(); }
                return;
            }
            $.ajax({
                url: ajax_object.ajax_url,
                type: 'POST',
                data: {
                    action: 'load_press_releases',
                    paged: page
                },
                beforeSend: function () {
                    $('#press-release-results').html('<p>Loading...</p>');
                },
                success: function (response) {
                    $('#press-release-results').html(response.posts);
                    $('.ajax-pagination-wrap').html(response.pagination);
                    $('html, body').animate({
                        scrollTop: $('#press-release-results').offset().top - 200
                    }, 10);
                }
            });
        }
        if ($('#press-release-results').length) {
            loadPressReleases();
        }
        $(document).on('click', '.ajax-page-link', function (e) {
            e.preventDefault();
            let page = $(this).data('page');
            loadPressReleases(page);
        });
    });

    let originalItems = [];
    function groupItems($items, groupSize) {
        const groups = [];
        for (let i = 0; i < $items.length; i += groupSize) {
            const $group = $('<div class="item-group"></div>');
            for (let j = 0; j < groupSize; j++) {
                if ($items[i + j]) {
                    $group.append($items[i + j]);
                }
            }
            groups.push($group);
        }
        return groups;
    }

    function getGroupSize() {
        const width = window.innerWidth;
        if (width >= 1024) return 6;       // Desktop: 2x3
        if (width >= 768) return 4;        // Tablet: 2x2
        return 1;                          // Mobile: 2x2
    }

    function initOwlCarousel() {
        const $carousel = $('#BoardMemberSlide');
        const groupSize = getGroupSize();
        if ($carousel.hasClass('owl-loaded')) {
            $carousel.trigger('destroy.owl.carousel');
            $carousel.removeClass('owl-loaded');
            $carousel.find('.owl-stage-outer').children().unwrap();
        }
        $carousel.empty();
        const grouped = groupItems(originalItems.map(i => i.clone()), groupSize);
        $carousel.append(grouped);
        $carousel.owlCarousel({
            items: 1,
            nav: true,
            dots: true,
            margin: 10
        });
        $('#custom-prev').off('click').on('click', () => {
            $carousel.trigger('prev.owl.carousel');
        });
        $('#custom-next').off('click').on('click', () => {
            $carousel.trigger('next.owl.carousel');
        });
        const $dots = $('.custom-dots');
        $dots.empty();
        for (let i = 0; i < grouped.length; i++) {
            const $dot = $(`<button class="dot" data-slide="${i}">${i + 1}</button>`);
            $dots.append($dot);
        }
        $('.custom-dots .dot').off('click').on('click', function () {
            const index = $(this).data('slide');
            $carousel.trigger('to.owl.carousel', [index, 300]);
        });
        $carousel.on('changed.owl.carousel', function (event) {
            const index = event.item.index;
            $('.custom-dots .dot').removeClass('active');
            $('.custom-dots .dot').eq(index).addClass('active');
        });
        $('.custom-dots .dot').eq(0).addClass('active');
    }

    $(document).ready(function () {
        originalItems = $('#BoardMemberSlide .item').toArray().map(el => $(el).clone());
        initOwlCarousel();
        let resizeTimer;
        $(window).on('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(initOwlCarousel, 300);
        });
    });

    jQuery(document).ready(function ($) {
        "use strict";
        var $carousel = $('#MoreMemberSlide').owlCarousel({
            loop: true,
            center: true,
            nav: false,
            items: 3,
            margin: 0,
            autoplay: false,
            autoplayTimeout: 30000,
            autoplayHoverPause: true,
            autoplaySpeed: 1000,
            dots: false, // Disable Owl's default dots
            smartSpeed: 450,
            responsive: {
                0: { items: 1 },
                768: { items: 2 },
                1170: { items: 3 }
            }
        });

        $('#more-prev').off('click').on('click', function () {
            $carousel.trigger('prev.owl.carousel');
        });
        $('#more-next').off('click').on('click', function () {
            $carousel.trigger('next.owl.carousel');
        });
        const $dots = $('#more-dots');
        $dots.empty();
        const slideCount = $carousel.find('.owl-item:not(.cloned)').length;
        for (let i = 0; i < slideCount; i++) {
            const $dot = $(`<button class="dot" data-slide="${i}">${i + 1}</button>`);
            $dots.append($dot);
        }
        $dots.on('click', '.dot', function () {
            const index = $(this).data('slide');
            $carousel.trigger('to.owl.carousel', [index, 300]);
        });
        $carousel.on('changed.owl.carousel', function (event) {
            const index = event.item.index - event.relatedTarget._clones.length / 2;
            const realIndex = ((index % slideCount) + slideCount) % slideCount; // Normalize index
            $dots.find('.dot').removeClass('active');
            $dots.find('.dot').eq(realIndex).addClass('active');
        });
        $dots.find('.dot').eq(0).addClass('active');
    });

    jQuery(document).ready(function ($) {
        "use strict";
        var owl = $('#HomeV4Slider').owlCarousel({
            loop: true,
            center: true,
            nav: false,
            items: 3,
            margin: 0,
            autoplay: true, // Activation de l'autoplay
            autoplayTimeout: 30000, // Temps d'attente entre chaque auto-slide (30 secondes)
            autoplayHoverPause: true, // Pause lors du survol avec la souris
            autoplaySpeed: 1000, // Vitesse de transition (1 seconde)
            dots: true,
            smartSpeed: 450, // Vitesse de transition normale
            responsive: {
                0: { items: 1 },
                768: { items: 1 },
                1170: { items: 1 }
            }
        });
    });

    $('.SuccessStories').owlCarousel({
        loop: true,
        margin: 30,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    })

    $('.TestimonialsSlider').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2, margin: 30 },
            1024: { items: 3, margin: 50 }
        }
    })

    $('.RealTools').owlCarousel({
        loop: true,
        margin: 5,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2 },
            1024: { items: 3 }
        }
    })

    $(document).ready(function () {
        $(".CoursesCarousel").owlCarousel({
            loop: true,
            margin: 20,
            nav: true,
            responsive: {
                0: { items: 1 },
                768: { items: 3 },
                1024: { items: 4 }
            }
        });
    });

    $('.Testimonialscarousel').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 2, margin: 20 },
            1024: { items: 3, margin: 30 }
        }
    })

    $('.CommunityReviewsCarousel').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: false,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 1, margin: 20 },
            1025: { items: 2, margin: 30 }
        }
    })

    $('.ReviewsAcrossSlider').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: false,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 1 },
            1025: { items: 2 },
            1200: { items: 3 }
        }
    })
    jQuery(document).ready(function ($) {
        $(".load-more").on("click", function (e) {
            e.preventDefault();
            var button = $(this);
            var page = parseInt(button.attr("data-page")) + 1;
            var maxPages = button.data("max");
            var currentPostId = button.data("current-id");
            $.ajax({
                url: ajax_object.ajax_url,
                type: "POST",
                data: {
                    action: "load_more_jobs",
                    page: page,
                    current_id: currentPostId
                },
                beforeSend: function () {
                    button.text("Loading...");
                },
                success: function (response) {
                    console.log(response);
                    if (response) {
                        $(".job-listing-wrapper").append(response);
                        button.attr("data-page", page).text("Load More Roles");
                        if (page >= maxPages) {
                            button.remove(); // hide button when finished
                        }
                    } else {
                        button.remove();
                    }
                },
                error: function (xhr, status, error) {
                    console.log("AJAX Error:", status, error);
                }
            });
        });
    });

    $('.WhatOurPartnersSayCarousel').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: false,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 1 },
            1025: { items: 2 },
            1200: { items: 3 }
        }
    })

    $('.WhatUserSaySlider').owlCarousel({
        loop: true,
        margin: 20,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        dots: true,
        nav: false,
        items: 1,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 1 },
            991: { items: 2 },
            1200: { items: 3.2 },
            1400: { items: 4.2 }
        }
    })

    $('.winner-slider').owlCarousel({
        items: 1,
        loop: true,
        margin: 0,
        nav: false,
        dots: false,
        autoplay: true,
        autoplayTimeout: 2500,
        autoplayHoverPause: true,
        smartSpeed: 1000,
    });

    $('.aligned-certification__courses').owlCarousel({
        items: 1,
        loop: false,
        margin: 0,
        nav: true,
        dots: false,
        autoplay: false,
        autoplayTimeout: 2500,
        navText: [
            '<i class="fa-solid fa-arrow-left-long"></i></i>',
            '<i class="fa-solid fa-arrow-right-long"></i>'
        ]
    });

     $('.pathways-ownwords-slider').owlCarousel({
        items: 3,
        loop: true,
        dots: true,
        nav: false,
        margin: 20,
        autoplay: true,
        autoplayTimeout: 5000,
        autoplayHoverPause: true,
        responsiveClass: true,
        responsive: {
            0: { items: 1 },
            768: { items: 3 }
        },
         navText: [
            '<i class="fa-solid fa-arrow-left-long"></i></i>',
            '<i class="fa-solid fa-arrow-right-long"></i>'
        ]
    })

    jQuery(document).ready(function ($) {
        function getCookie(name) {
            var match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
            if (match) return match[2];
        }
        var mode = getCookie('site_mode');
        if (mode === "business") {
            $(".tab-business").addClass("current-menu-item active");
            $(".tab-individual").removeClass("current-menu-item active");
            $(".tab-partner").removeClass("current-menu-item active");
        }
        if (mode === "individual") {
            $(".tab-individual").addClass("current-menu-item active");
            $(".tab-business").removeClass("current-menu-item active");
            $(".tab-partner").removeClass("current-menu-item active");
        }
        if (mode === "partner") {
            $(".tab-partner").addClass("current-menu-item active");
            $(".tab-individual").removeClass("current-menu-item active");
            $(".tab-business").removeClass("current-menu-item active");
        }
        $(".tab-business a").on("click", function (e) {
            e.preventDefault();
            document.cookie = "site_mode=business; path=/; max-age=2592000; SameSite=Lax";
            var url = $(this).attr("href");
            url += (url.indexOf('?') > -1) ? "&mode=business" : "?mode=business";
            window.location.href = url;
        });
        $(".tab-individual a").on("click", function (e) {
            e.preventDefault();
            document.cookie = "site_mode=individual; path=/; max-age=2592000; SameSite=Lax";
            var url = $(this).attr("href");
            url += (url.indexOf('?') > -1) ? "&mode=individual" : "?mode=individual";
            window.location.href = url;
        });
        $(".tab-partner a").on("click", function (e) {
            e.preventDefault();
            document.cookie = "site_mode=partner; path=/; max-age=2592000; SameSite=Lax";
            var url = $(this).attr("href");
            url += (url.indexOf('?') > -1) ? "&mode=partner" : "?mode=partner";
            window.location.href = url;
        });
    });

 
  jQuery(document).ready(function ($) {
    function updateCarousel() {
      const isMobile = window.innerWidth < 991;

      $('.cs-hive').each(function () {
        const $hive = $(this);

        if (isMobile) {
          $hive.addClass('owl-carousel');

          if (!$hive.hasClass('owl-loaded')) {
            if (typeof $.fn.owlCarousel !== 'function') {
              console.error('Owl Carousel JavaScript is not loaded.');
              return;
            }

            $hive.owlCarousel({
              items: 1,
              loop: false,
              nav: false,
              dots: true
            });
          }
        } else {
          if ($hive.hasClass('owl-loaded')) {
            $hive.trigger('destroy.owl.carousel');
          }
          $hive.removeClass('owl-carousel');
        }
      });
    }

    updateCarousel();
    $(window).on('resize orientationchange', updateCarousel);
  });

});




jQuery(document).ready(function ($) {
    /* =======================
       COUNTER (SCROLL)
    ======================= */
    if ($('.counter').length) {

        const formatNumber = (num) => {
            return Number(num).toLocaleString("en-US");
        };

        const animateCounter = function ($el) {
            let target = Number($el.data('target'));

            if (isNaN(target)) return;

            const suffix = $el.data('suffix') || "";
            const duration = $el.data('duration') || 1500;

            let count = 0;
            const increment = target / (duration / 16);

            const update = () => {
                count += increment;

                if (count < target) {
                    $el.text(formatNumber(Math.floor(count)) + suffix);
                    requestAnimationFrame(update);
                } else {
                    $el.text(formatNumber(target) + suffix);
                }
            };

            update();
        };

        const isInViewport = function (el) {
            const elementTop = el.offset().top;
            const elementBottom = elementTop + el.outerHeight();

            const viewportTop = $(window).scrollTop();
            const viewportBottom = viewportTop + $(window).height();

            return elementBottom > viewportTop && elementTop < viewportBottom;
        };

        let triggered = false;

        $(window).on('scroll', function () {
            $('.counter').each(function () {
                if (isInViewport($(this)) && !$(this).hasClass('counted')) {
                    animateCounter($(this));
                    $(this).addClass('counted'); // prevent repeat
                }
            });
        });

        // trigger on load if already visible
        $(window).trigger('scroll');
    }


    if ($('.partnerSlider').length) {
        let partnerSlider = $('.partnerSlider');
        partnerSlider.owlCarousel({
            loop: true,
            autoplay: true,
            autoplayTimeout: 3000,
            autoplaySpeed: 3000,
            slideTransition: 'linear',
            autoplayHoverPause: true,
            nav: false,
            dots: false,
            margin: 60,
            responsiveClass: true,
            responsive: {
                0: { items: 2, margin: 40, },
                600: { items: 3, },
                1000: { items: 4, },
                1200: { items: 5, }
            }
        });
    }
    if ($('.atp-testimonialSlider').length) {
        $('.atp-testimonialSlider').owlCarousel({
            loop: true,
            margin: 15,
            center: true,
            autoplay: true,
            autoplayTimeout: 5000,
            autoplayHoverPause: true,
            dots: true,
            nav: false,
            items: 1,
            responsiveClass: true,
            responsive: {
                0: { items: 1, margin: 15, },
                992: { items: 3, }
            }
        })
    }
})


document.addEventListener("DOMContentLoaded", function () {
    const counters = document.querySelectorAll(".odometer");
    if(counters.length){
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.target);
                // Initialize odometer
                const od = new Odometer({
                    el: el,
                    value: 0,
                    duration: 3000
                });
                setTimeout(() => {
                    od.update(target);
                }, 500);
                observer.unobserve(el);
            });
        }, {
            threshold: 0.5
        });
        counters.forEach(counter => observer.observe(counter));
    }
});


// Revamp Homepage JS

// document.addEventListener("DOMContentLoaded", function () {
//   const h1 = document.querySelector(".home_page_banner_content h1");
//   const h2 = document.querySelector(".home_page_banner_content h2");

//   if (!h1 || !h2) return;

//   const h1Text = "AI Is Rewriting Every Role.";
//   const h2Text = h2.textContent.trim();

//   function startTyping() {
//     let h1Index = 0;
//     let h2Index = 0;

//     h1.textContent = "";
//     h2.textContent = "";
//     h2.style.visibility = "hidden";

//     function typeH1() {
//       if (h1Index < h1Text.length) {
//         h1.textContent += h1Text.charAt(h1Index++);
//         setTimeout(typeH1, 80);
//       } else {
//         h2.style.visibility = "visible";
//         setTimeout(typeH2, 300);
//       }
//     }

//     function typeH2() {
//       if (h2Index < h2Text.length) {
//         h2.textContent += h2Text.charAt(h2Index++);
//         setTimeout(typeH2, 60);
//       } else {
//         setTimeout(startTyping, 3000); // Restart after 3 seconds
//       }
//     }

//     typeH1();
//   }

//   startTyping();
// });

document.addEventListener("DOMContentLoaded", function () {
    const h1 = document.querySelector(".home_page_banner_content h1");
    const h2 = document.querySelector(".home_page_banner_content h2");

    if (!h1 || !h2) return;

    const h1Texts = (h1.dataset.phrases || "")
        .split("|")
        .map((text) => text.trim())
        .filter(Boolean);

    const h2Texts = (h2.dataset.phrases || "")
        .split("|")
        .map((text) => text.trim())
        .filter(Boolean);

    if (!h1Texts.length || !h2Texts.length) return;

    let textIndex = 0;

    function startTyping() {
        let h1Index = 0;
        let h2Index = 0;

        h1.textContent = "";
        h2.textContent = "";
        h2.style.visibility = "hidden";

        function typeH1() {
            if (h1Index < h1Texts[textIndex].length) {
                h1.textContent += h1Texts[textIndex].charAt(h1Index);
                h1Index++;
                setTimeout(typeH1, 80);
            } else {
                h2.style.visibility = "visible";
                setTimeout(typeH2, 300);
            }
        }

        function typeH2() {
            const h2Text = h2Texts[textIndex % h2Texts.length];

            if (h2Index < h2Text.length) {
                h2.textContent += h2Text.charAt(h2Index);
                h2Index++;
                setTimeout(typeH2, 60);
            } else {
                setTimeout(function () {
                    textIndex = (textIndex + 1) % h1Texts.length;
                    startTyping();
                }, 3000);
            }
        }

        typeH1();
    }

    startTyping();
});

jQuery(document).ready(function ($) {

    $('.results-stats .result-stat').hover(function () {
        $('.results-stats .result-stat').removeClass('active');
        $(this).addClass('active');
    });

    $('.enterprise-case-slider').owlCarousel({
        items: 1,
        loop: true,
        margin: 15,
        nav: true,
        dots: false,
        autoplay: false,
        smartSpeed: 600,
         navText: [
      '<i class="fa-solid fa-arrow-left-long"></i>',
      '<i class="fa-solid fa-arrow-right-long"></i>'
    ],

    });

    $('.customer-testimonials-slider').owlCarousel({
    loop: true,
    margin: 30,
    nav: false,
    dots: true,
    autoplay: true,
    smartSpeed: 600,
    autoplayTimeout: 5000,

   responsive: {
    0: {
        items: 1.2,
        margin: 15
    },

    375: {
        items: 1.2,
        margin: 15
    },

    768: {
        items: 2.5,
        margin: 15
    },

    992: {
        items: 2.5,
        margin: 15
    },

    1200: {
        items: 3.5,
        margin: 30
    }
}

});

})



// Certifications Built Js start From Here
jQuery(function ($) {
    var $cards = $('.ai-architect-card');
    var $tabs = $('.ai-architect-tab li');
    var $tabScroller = $('.ai-architect-tab');
    var totalCards = $cards.length;
    var currentIndex = $cards.index($('.ai-architect-card.active'));
    var stackGap = 79.5;

    if (!totalCards) {
        return;
    }

    if (currentIndex < 0) {
        currentIndex = 0;
    }

    function scrollActiveTabIntoView() {
        var scroller = $tabScroller.get(0);
        var activeTab = $tabs.eq(currentIndex).get(0);

        if (!scroller || !activeTab) {
            return;
        }

        var scrollerRect = scroller.getBoundingClientRect();
        var tabRect = activeTab.getBoundingClientRect();

        var targetPosition =
            scroller.scrollLeft +
            (tabRect.left - scrollerRect.left) -
            ((scroller.clientWidth - tabRect.width) / 2);

        scroller.scrollTo({
            left: targetPosition,
            behavior: 'smooth'
        });
    }

    function updateCards() {
    var width = $(window).width();
    var isMobile = width <= 767;
    var isTablet = width <= 1040;

    $cards.each(function (index) {
        var $card = $(this);
        var position = (index - currentIndex + totalCards) % totalCards;
        var spacing = isMobile ? 30 : isTablet ? 43.3 : stackGap;

        $card
            .toggleClass('active', position === 0)
            .css({
                '--card-position': (position * spacing) + 'px',
                'z-index': position === 0 ? 20 : 20 - position
            });
    });

    $tabs
        .removeClass('active')
        .eq(currentIndex)
        .addClass('active');

    scrollActiveTabIntoView();
}

    function setActive(index) {
        currentIndex = (index + totalCards) % totalCards;
        updateCards();
    }

    $cards.on('click', function () {
        setActive($cards.index(this));
    });

    $tabs.on('click', function () {
        setActive($tabs.index(this));
    });

    $('#aiNextBtn').on('click', function () {
        setActive(currentIndex + 1);
    });

    $('#aiPrevBtn').on('click', function () {
        setActive(currentIndex - 1);
    });

    $(window).on('resize', updateCards);

    var scrollContainer = $tabScroller.get(0);

    if (scrollContainer) {
        scrollContainer.addEventListener(
            'wheel',
            function (event) {
                if (event.deltaY !== 0) {
                    event.preventDefault();

                    this.scrollBy({
                        left: event.deltaY,
                        behavior: 'smooth'
                    });
                }
            },
            { passive: false }
        );
    }

    updateCards();
});

// Globe Js


document.addEventListener("DOMContentLoaded", function () {

    const canvas = document.getElementById("globeCanvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let width,height,cx,cy,radius
    let rotationX = 0;
    let targetRotationX = 0;
    let worldMap = null;
    let points = [];

    function resize() {

        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        width = rect.width;
        height = rect.height;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform( dpr, 0, 0, dpr, 0, 0 );

        cx = width / 2;
        cy = height / 2;

        radius = Math.min(width, height) * 0.42;

        createNetworkPoints();
    }


    fetch(
        "https://raw.githubusercontent.com/johan/world.geo.json/master/countries.geo.json"
    )
        .then(response => {

            if (!response.ok) {
                throw new Error("World map failed to load");
            }

            return response.json();

        })
        .then(data => {

            worldMap = data;

        })
        .catch(error => {

            console.error(
                "World map error:",
                error
            );

        });


    function createNetworkPoints() {

        points = [];

        const count = 100;

        for (let i = 0; i < count; i++) {

            const y =
                1 -
                (i / (count - 1)) * 2;

            const r =
                Math.sqrt(
                    Math.max(
                        0,
                        1 - y * y
                    )
                );

            const theta =
                Math.PI *
                (3 - Math.sqrt(5)) *
                i;

            points.push({

                x:
                    Math.cos(theta) * r,

                y: y,

                z:
                    Math.sin(theta) * r

            });
        }
    }


    function geoTo3D(lon, lat) {

        const longitude =
            lon * Math.PI / 180;

        const latitude =
            lat * Math.PI / 180;

        const cosLat =
            Math.cos(latitude);

        return {

            x:
                cosLat *
                Math.cos(longitude),

            y:
                Math.sin(latitude),

            z:
                cosLat *
                Math.sin(longitude)

        };
    }

    function project(point) {

    const cos = Math.cos(rotationX);
    const sin = Math.sin(rotationX);

    // Horizontal rotation: right ↔ left
    const x =
        point.x * cos -
        point.z * sin;

    const z =
        point.x * sin +
        point.z * cos;

    return {
        x: cx + x * radius,
        y: cy + point.y * radius,
        z: z
    };

}

    function drawWorldMap() {

        if (!worldMap) return;

        worldMap.features.forEach(feature => {

            if (!feature.geometry) return;

            const geometry =
                feature.geometry;

            if (
                geometry.type ===
                "Polygon"
            ) {

                geometry.coordinates.forEach(
                    ring => drawMapRing(ring)
                );

            }

            else if (
                geometry.type ===
                "MultiPolygon"
            ) {

                geometry.coordinates.forEach(
                    polygon => {

                        polygon.forEach(
                            ring => drawMapRing(ring)
                        );

                    }
                );
            }
        });
    }

    function drawMapRing(coordinates) {

        if (
            !coordinates ||
            coordinates.length < 2
        ) {
            return;
        }

        let previous = null;
        let started = false;

        coordinates.forEach(coordinate => {

            const point =
                geoTo3D(
                    coordinate[0],
                    coordinate[1]
                );

            const p =
                project(point);


            if (p.z < 0) {

                if (started) {
                    ctx.stroke();
                }

                previous = null;
                started = false;

                return;
            }


            /*
            Start path
            */

            if (!previous) {

                ctx.beginPath();

                ctx.moveTo(
                    p.x,
                    p.y
                );

                previous = p;
                started = true;

                return;
            }


            /*
            Prevent lines jumping
            across globe edge
            */

            const distance =
                Math.hypot(
                    p.x - previous.x,
                    p.y - previous.y
                );


            if (
                distance >
                radius * 0.22
            ) {

                ctx.stroke();

                ctx.beginPath();

                ctx.moveTo(
                    p.x,
                    p.y
                );

            } else {

                ctx.lineTo(
                    p.x,
                    p.y
                );
            }

            previous = p;
        });


        if (started) {

            ctx.strokeStyle =
                "rgba(255, 255, 255, 0.82)";

            ctx.lineWidth = 0.75;

            ctx.lineCap = "round";
            ctx.lineJoin = "round";

            ctx.stroke();
        }
    }

    function drawNetwork() {

    const projected = points.map(project);

    const connections = new Set();

    points.forEach((point, i) => {


        if (projected[i].z < -0.15) {
            return;
        }

        const distances = [];

        points.forEach((other, j) => {

            if (i === j) return;


            if (projected[j].z < -0.15) {
                return;
            }

            const dx =
                point.x - other.x;

            const dy =
                point.y - other.y;

            const dz =
                point.z - other.z;

            const distance =
                dx * dx +
                dy * dy +
                dz * dz;

            distances.push({
                index: j,
                distance: distance
            });

        });

        distances.sort(
            (a, b) =>
                a.distance -
                b.distance
        );

        distances
            .slice(0, 3)
            .forEach(connection => {

                const j =
                    connection.index;

                const key =
                    i < j
                        ? `${i}-${j}`
                        : `${j}-${i}`;

                connections.add(key);

            });

    });

    connections.forEach(key => {

        const [i, j] =
            key.split("-").map(Number);

        const p1 =
            projected[i];

        const p2 =
            projected[j];


        if (
            p1.z < -0.15 ||
            p2.z < -0.15
        ) {
            return;
        }

        const depth =
            Math.min(
                (p1.z + 1) / 2,
                (p2.z + 1) / 2
            );


        const opacity =
            0.12 +
            depth * 0.28;

        ctx.beginPath();

        ctx.moveTo(
            p1.x,
            p1.y
        );

        ctx.lineTo(
            p2.x,
            p2.y
        );

        ctx.strokeStyle =
            `rgba(91, 124, 250,${opacity})`;

        ctx.lineWidth =
            0.55;

        ctx.stroke();

    });

    projected.forEach(p => {

        if (p.z < -0.2) {
            return;
        }


        const depth =
            (p.z + 1) / 2;


        const size =
            0.8 +
            depth * 2;

        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            size * 3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(91, 124, 250,${0.06 * depth})`;

        ctx.fill();


        ctx.beginPath();

        ctx.arc(
            p.x,
            p.y,
            size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(91, 124, 250,${0.35 + depth * 0.65})`;

        ctx.fill();

    });

}

    function drawGlobeBorder() {

        ctx.beginPath();

        ctx.arc(
            cx,
            cy,
            radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            "rgba(255, 255, 255, 0.55)";

        ctx.lineWidth = 1;

        ctx.stroke();
    }

    function draw() {

        ctx.clearRect(
            0,
            0,
            width,
            height
        );


        drawWorldMap();

        drawNetwork();

        drawGlobeBorder();

      rotationX +=(targetRotationX - rotationX) * 0.08;


        requestAnimationFrame(draw);
    }

    document
        .querySelectorAll(
            ".results-stats .result-stat"
        )
        .forEach((stat, index) => {

            stat.addEventListener(
                "mouseenter",
                () => {


                    targetRotationX =
                           -(index + 1) * Math.PI * 0.4;
                }
            );
        });

    resize();

    window.addEventListener(
        "resize",
        resize
    );

    draw();

});

