/* global aisearch3_params */
jQuery(function ($) {
    const apiBase = 'https://us-central1-aicerts-1709636753412.cloudfunctions.net/api/v1/search';
    const debounceMs = 350;
    const searchUrl = (aisearch3_params && aisearch3_params.search_url) ? aisearch3_params.search_url : (window.location.origin + '/search');
    const isSearchPage = (window.location.pathname === '/search/' || window.location.pathname === '/search');

    // Filter state
    let currentFilters = {
        searchBy: 'all',
        contentTypes: []
    };

    const $courseResults = $('#aisearch3-course-results');
    const $lessonResults = $('#aisearch3-lesson-results');
    const $courseCount = $('#aisearch3-courses-count');
    const $lessonCount = $('#aisearch3-lessons-count');
    const $coursesSection = $('#aisearch3-courses-section');
    const $lessonsSection = $('#aisearch3-lessons-section');
    const $activeFiltersBar = $('#aisearch3-active-filters');
    const $filterChips = $('#aisearch3-filter-chips');
    const $searchByFilter = $('#aisearch3-search-by');
    const $contentTypeFilters = $('.aisearch3-content-type');

    function escapeHtml(value) {
        return String(value || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fetchResults(query, searchBy, contentTypes) {
        const q = String(query || '').trim();
        if (!q) {
            return Promise.resolve({ courses: [], lessons: [] });
        }

        const scope = searchBy || currentFilters.searchBy || 'all';
        const types = contentTypes || currentFilters.contentTypes || [];

        let url = apiBase + '?query=' + encodeURIComponent(q) + '&searchBy=' + encodeURIComponent(scope);
        
        if (types.length > 0) {
            types.forEach(function(type) {
                url += '&contentTypes=' + encodeURIComponent(type);
            });
        }

        return fetch(url, {
            method: 'GET'
        })
            .then(function (res) {
                if (!res.ok) {
                    throw new Error('Search request failed');
                }
                return res.json();
            })
            .then(function (data) {
                const payload = data && data.data ? data.data : {};
                return {
                    courses: payload.courses || [],
                    lessons: payload.lessons || []
                };
            });
    }

    function renderActiveFilters() {
        const chips = [];

        if (currentFilters.searchBy && currentFilters.searchBy !== 'all') {
            const label = currentFilters.searchBy.charAt(0).toUpperCase() + currentFilters.searchBy.slice(1);
            chips.push('<span class="aisearch3-filter-chip" data-filter-type="searchBy" data-filter-value="' + escapeHtml(currentFilters.searchBy) + '">' +
                'Search By: ' + label +
                '<button type="button" class="aisearch3-chip-remove" aria-label="Remove filter">&#x2715;</button>' +
                '</span>');
        }

        currentFilters.contentTypes.forEach(function(type) {
            const label = type.charAt(0).toUpperCase() + type.slice(1);
            chips.push('<span class="aisearch3-filter-chip" data-filter-type="contentType" data-filter-value="' + escapeHtml(type) + '">' +
                label +
                '<button type="button" class="aisearch3-chip-remove" aria-label="Remove filter">&#x2715;</button>' +
                '</span>');
        });

        if (chips.length) {
            $filterChips.html(chips.join(''));
            $activeFiltersBar.show();
        } else {
            $filterChips.empty();
            $activeFiltersBar.hide();
        }
    }

    function renderCourses(courses, query) {
        if (!$courseResults.length) {
            return;
        }

        if (!courses || !courses.length) {
            if ($coursesSection.length) {
                $coursesSection.hide();
            }
            $courseCount.text('');
            return;
        }

        if ($coursesSection.length) {
            $coursesSection.show();
        }
        $courseCount.text(courses.length + ' results');

        let html = '';
        courses.forEach(function (course) {
            const name = escapeHtml(course.name || 'Untitled Course');
            const imageURL = course.imageURL || '';
            const websiteUrl = escapeHtml(course.websiteUrl || '#');
            const media = imageURL
                ? '<img src="' + escapeHtml(imageURL) + '" alt="' + name + '">' 
                : '<div class="aisearch3-img-placeholder"></div>';

            html +=
                '<div class="col-lg-4 col-md-6 mb-3">' +
                    '<a class="aisearch3-course-card" href="' + websiteUrl + '">' +
                        '<div class="aisearch3-course-thumb">' + media + '</div>' +
                        '<div class="aisearch3-course-content">' +
                            '<span class="aisearch3-course-pill">Course</span>' +
                            '<h3>' + name + '</h3>' +
                        '</div>' 
                       +
                        '</span>' +
                    '</a>' +
                '</div>';
        });

        $courseResults.html(html);
    }

    function renderLessons(lessons, query) {
        if (!$lessonResults.length) {
            return;
        }

        if (!lessons || !lessons.length) {
            if ($lessonsSection.length) {
                $lessonsSection.hide();
            }
            $lessonCount.text('');
            return;
        }

        if ($lessonsSection.length) {
            $lessonsSection.show();
        }
        $lessonCount.text(lessons.length + ' results');

        function getContentIcon(type) {
            const normalized = String(type || '').toLowerCase();
            const icons = {
                ebook: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-book-text w-5 h-5 text-white"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path><path d="M8 11h8"></path><path d="M8 7h6"></path></svg>',
                video: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-play w-5 h-5 text-white"><circle cx="12" cy="12" r="10"></circle><polygon points="10 8 16 12 10 16 10 8"></polygon></svg>',
                podcast: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-headphones w-5 h-5 text-white"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"></path></svg>',
                audio: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-headphones w-5 h-5 text-white"><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"></path></svg>'
            };
            return icons[normalized] || icons.video;
        }

        let html = '';
        lessons.forEach(function (lesson) {
            const lessonName = escapeHtml(lesson.displayName || 'Untitled Lesson');
            const contentType = escapeHtml(lesson.contentType || 'lesson');
            const course = lesson.course || {};
            const courseName = escapeHtml(course.name || '');
            const courseImage = course.imageURL || '';
            const courseUrl = escapeHtml(course.websiteUrl || '#');
            const icon = getContentIcon(contentType);
            const media = courseImage
                ? '<img src="' + escapeHtml(courseImage) + '" alt="' + lessonName + '">' 
                : '<div class="aisearch3-img-placeholder"></div>';

            html +=
                '<div class="col-12 mb-3">' +
                    '<div class="aisearch3-lesson-card">' +
                        '<div class="aisearch3-lesson-icon">' + icon + '</div>' +
                        '<div class="aisearch3-lesson-info">' +
                            '<div class="aisearch3-lesson-tags">' +
                                '<span class="aisearch3-tag">Lesson</span>' +
                                '<span class="aisearch3-tag">' + contentType.charAt(0).toUpperCase() + contentType.slice(1) + '</span>' +
                            '</div>' +
                            (courseUrl !== '#'
                                ? '<h3><a class="aisearch3-lesson-title" href="' + courseUrl + '">' + lessonName + '</a></h3>'
                                : '<h3>' + lessonName + '</h3>') +
                            (courseName ? '<p>In course: ' + courseName + '</p>' : '') +
                        '</div>' +
                        '<div class="aisearch3-lesson-thumb">' +
                            (courseUrl !== '#' ? '<a href="' + courseUrl + '">' + media + '</a>' : media) +
                        '</div>' +
                    '</div>' +
                '</div>';
        });

        $lessonResults.html(html);
    }

    function renderSuggestionList($container, courses) {
        if (!courses || !courses.length) {
            $container.hide().empty();
            return;
        }

        const html = courses.slice(0, 6).map(function (course) {
            const name = escapeHtml(course.name || 'Untitled Course');
            const url = escapeHtml(course.websiteUrl || '#');
            return '<a class="aisearch3-suggestion-item" href="' + url + '" data-name="' + name + '">' + name + '</a>';
        }).join('');

        $container.html(html).show();
    }

    function bindSuggestions($input) {
        const $form = $input.closest('form');
        let $suggestions = $form.find('.aisearch3-suggestions');

        if (!$suggestions.length) {
            $suggestions = $('<div class="aisearch3-suggestions" style="display:none;"></div>');
            $form.append($suggestions);
        }

        let timer = null;

        $input.on('input', function () {
            const query = String($input.val() || '').trim();
            clearTimeout(timer);

            if (query.length < 2) {
                $suggestions.hide().empty();
                return;
            }

            timer = setTimeout(function () {
                fetchResults(query, 'courses')
                    .then(function (data) {
                        renderSuggestionList($suggestions, data.courses || []);
                    })
                    .catch(function () {
                        $suggestions.hide().empty();
                    });
            }, debounceMs);
        });

        $suggestions.on('click', '.aisearch3-suggestion-item', function (event) {
            const selectedName = $(this).data('name') || '';
            const selectedUrl = $(this).attr('href') || '#';
            $input.val(selectedName);
            syncInputs(selectedName, $input);
            $suggestions.hide().empty();

            if (isSearchPage) {
                event.preventDefault();
                updateUrl(selectedName);
                searchCertificates(selectedName);
                return;
            }

            if (selectedUrl !== '#') {
                return;
            }

            event.preventDefault();
            window.location.href = searchUrl + '/?q=' + encodeURIComponent(selectedName);
        });

        $(document).on('click', function (event) {
            if (!$(event.target).closest($form).length) {
                $suggestions.hide();
            }
        });
    }

    function updateUrl(query) {
        if (!isSearchPage) {
            return;
        }
        const url = new URL(window.location.href);
        if (query) {
            url.searchParams.set('q', query);
        } else {
            url.searchParams.delete('q');
        }
        history.replaceState(null, '', url);
    }

    function searchCertificates(query) {
        const q = String(query || '').trim();

        if (!$courseResults.length && !$lessonResults.length) {
            return;
        }

        if (!q) {
            $coursesSection.show();
            $lessonsSection.show();
            if ($courseResults.length) {
                $courseResults.html('<p class="text-center">Type to search.</p>');
            }
            if ($lessonResults.length) {
                $lessonResults.html('<p class="text-center">Type to search.</p>');
            }
            $courseCount.text('');
            $lessonCount.text('');
            return;
        }

        $coursesSection.show();
        $lessonsSection.show();
        if ($courseResults.length) {
            $courseResults.html('<p class="text-center">Loading...</p>');
        }
        if ($lessonResults.length) {
            $lessonResults.html('<p class="text-center">Loading...</p>');
        }

        fetchResults(q, currentFilters.searchBy, currentFilters.contentTypes)
            .then(function (data) {
                renderCourses(data.courses || [], q);
                renderLessons(data.lessons || [], q);
            })
            .catch(function () {
                $coursesSection.show();
                $lessonsSection.show();
                if ($courseResults.length) {
                    $courseResults.html('<p class="text-center">Unable to load results.</p>');
                }
                if ($lessonResults.length) {
                    $lessonResults.html('<p class="text-center">Unable to load results.</p>');
                }
                $courseCount.text('');
                $lessonCount.text('');
            });
    }

    const $allInputs = $('form#searchform input[name="q"]');

    function syncInputs(value, source) {
        $allInputs.each(function () {
            const $input = $(this);
            if (source && $input.is(source)) {
                return;
            }
            $input.val(value);
        });
    }
    $allInputs.each(function () {
        bindSuggestions($(this));
    });

    $('#searchform').on('submit', function (event) {
        const value = $(this).find('input[name="q"]').first().val() || '';
        syncInputs(value);
        if (!isSearchPage) {
            event.preventDefault();
            window.location.href = searchUrl + '/?q=' + encodeURIComponent(value);
            return;
        }
        event.preventDefault();
        updateUrl(value);
        searchCertificates(value);
    });

    if (isSearchPage) {
        const url = new URL(window.location.href);
        const q = url.searchParams.get('q') || '';
        syncInputs(q);

        if (q) {
            searchCertificates(q);
        } else {
            if ($courseResults.length) {
                $courseResults.html('<p class="text-center">Type to search.</p>');
            }
            if ($lessonResults.length) {
                $lessonResults.html('<p class="text-center">Type to search.</p>');
            }
            $courseCount.text('');
            $lessonCount.text('');
        }

        let searchTimer = null;
        $allInputs.on('input', function () {
            clearTimeout(searchTimer);
            const value = $(this).val() || '';
            syncInputs(value, this);
            searchTimer = setTimeout(function () {
                updateUrl(value);
                searchCertificates(value);
            }, debounceMs);
        });
    }

    function moveSearchForm() {
        if ($(window).width() <= 1191) {
            $('.search-form.searchbar-mainnav').appendTo('.search-in-mobile-view');
            $('#bs-example-navbar-collapse-1 .search-form').remove();
        } else {
            $('.search-in-mobile-view .search-form.searchbar-mainnav').prependTo('#bs-example-navbar-collapse-1');
            $('.search-in-mobile-view .search-form').remove();
        }
    }

    // Filter Event Listeners
    if ($searchByFilter.length) {
        $searchByFilter.on('change', function() {
            currentFilters.searchBy = $(this).val();
            renderActiveFilters();
            const $input = $allInputs.first();
            const query = $input.val() || '';
            if (query && isSearchPage) {
                searchCertificates(query);
            }
        });
    }

    if ($contentTypeFilters.length) {
        $contentTypeFilters.on('change', function() {
            currentFilters.contentTypes = [];
            $contentTypeFilters.each(function() {
                if ($(this).is(':checked')) {
                    currentFilters.contentTypes.push($(this).val());
                }
            });
            renderActiveFilters();
            const $input = $allInputs.first();
            const query = $input.val() || '';
            if (query && isSearchPage) {
                searchCertificates(query);
            }
        });
    }

    // Remove individual filter chip
    $(document).on('click', '.aisearch3-chip-remove', function() {
        const $chip = $(this).closest('.aisearch3-filter-chip');
        const filterType = $chip.data('filter-type');
        const filterValue = $chip.data('filter-value');

        if (filterType === 'searchBy') {
            currentFilters.searchBy = 'all';
            $searchByFilter.val('all');
        } else if (filterType === 'contentType') {
            currentFilters.contentTypes = currentFilters.contentTypes.filter(function(t) {
                return t !== filterValue;
            });
            $contentTypeFilters.filter('[value="' + filterValue + '"]').prop('checked', false);
        }

        renderActiveFilters();
        const query = $allInputs.first().val() || '';
        if (query && isSearchPage) {
            searchCertificates(query);
        }
    });

    // Clear all filters
    $('#aisearch3-clear-all').on('click', function() {
        currentFilters.searchBy = 'all';
        currentFilters.contentTypes = [];
        $searchByFilter.val('all');
        $contentTypeFilters.prop('checked', false);
        renderActiveFilters();
        const query = $allInputs.first().val() || '';
        if (query && isSearchPage) {
            searchCertificates(query);
        }
    });

    moveSearchForm();
});
