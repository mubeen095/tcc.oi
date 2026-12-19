(function ($) {
    'use strict';

    var config = window.AICTWTrainerSponsorData || null;
    if (!config || !config.formId || !config.sponsorFieldId || !config.courseFieldId) {
        return;
    }

    var sponsoredCourses = (config.sponsoredCourses || []).map(function (name) {
        return normalizeText(name);
    });

    function normalizeText(text) {
        return String(text || '')
            .replace(/[\u2012-\u2015]/g, '-')
            .replace(/\u00a0/g, ' ')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    function isSponsoredCourse(label) {
        var normalized = normalizeText(label);
        return sponsoredCourses.some(function (name) {
            return normalized.indexOf(name) === 0;
        });
    }

    function getForm($context) {
        var selector = '#gform_' + config.formId;
        var $form = $context ? $context.find(selector) : $(selector);
        return $form.length ? $form : null;
    }

    function getSponsorInputs($form) {
        return $form.find('#input_' + config.formId + '_' + config.sponsorFieldId + ' input');
    }

    function sponsorIsYes($form) {
        var $inputs = getSponsorInputs($form);
        if (!$inputs.length) {
            return false;
        }
        var selected = $inputs.filter(':checked').map(function () {
            return normalizeText($(this).val());
        }).get();
        return selected.indexOf('yes') !== -1;
    }

    function getCourseField($form) {
        var $select = $form.find('#input_' + config.formId + '_' + config.courseFieldId);
        if ($select.is('select')) {
            return { type: 'select', $el: $select };
        }

        var $checkboxes = $form.find('#field_' + config.formId + '_' + config.courseFieldId + ' input[type="checkbox"]');
        if ($checkboxes.length) {
            return { type: 'checkboxes', $el: $checkboxes };
        }

        return null;
    }

    function getMaxAdditional(isYes) {
        var key = isYes ? 'maxAdditionalYes' : 'maxAdditionalNo';
        var max = parseInt(config[key], 4);
        if (isNaN(max)) {
            max = parseInt(config.maxAdditional, 4);
        }
        return isNaN(max) ? 0 : max;
    }

    function showMessage($form, isYes) {
        var fieldSelector = '#field_' + config.formId + '_' + config.courseFieldId;
        var $field = $form.find(fieldSelector);
        if (!$field.length) {
            return;
        }

        var messageId = 'aictw-course-message';
        var $description = $field.find('.gfield_description').first();
        if (!$description.length) {
            $description = $('<div class="gfield_description"></div>').appendTo($field);
        }

        var $message = $description.find('#' + messageId);
        if (!$message.length) {
            $message = $('<div id="' + messageId + '" style="color:#cfa935;font-size:13px;margin-top:5px;line-height:14px;"></div>');
            $description.append($message);
        }

        var msg = isYes
            ? 'You can select any 4 certifications.'
            : 'You can select only 1 certification.';

        $message.html(msg);
    }

    function enforceSelectLimit($select, isYes) {
        if (!$select.prop('multiple')) {
            return;
        }

        var maxAdditional = getMaxAdditional(isYes);
        if (maxAdditional <= 0) {
            return;
        }

        var $selected = $select.find('option:selected');
        if ($selected.length <= maxAdditional) {
            return;
        }
        $selected.each(function (index, option) {
            if (index >= maxAdditional) {
                $(option).prop('selected', false);
            }
        });

        triggerSelectRefresh($select);
    }

    function applySelectState($select, isYes) {
        var sponsoredValues = [];
        $select.find('option').each(function () {
            var $option = $(this);
            var label = $option.text();
            if (isSponsoredCourse(label)) {
                $option.attr('data-aictw-sponsored', '1');
                sponsoredValues.push($option.val());
            } else {
                $option.removeAttr('data-aictw-sponsored');
            }
        });

        var selectedValues = normalizeValues($select.val());
        setSelectValues($select, $select.prop('multiple') ? [] : '');
        if (isYes) {
            var maxAdditional = getMaxAdditional(true);
            var limitedValues = selectedValues.slice(0, maxAdditional);
            if ($select.prop('multiple')) {
                updateTomSelectMaxItems($select, maxAdditional);
            }
            setSelectValues($select, limitedValues);
            toggleSponsoredSelectOptions($select, false);
            enforceSelectLimit($select, true);
            triggerSelectRefresh($select);
            updateTomSelectRemoveState($select, false, []);
            return;
        } else {
            if (selectedValues.length == 1) {
                var firstValue = selectedValues[0];
                setSelectValues($select, [firstValue]);
                triggerSelectRefresh($select);
                sponsoredValues = [firstValue];
            }
        }

        //setSelectValues($select, $select.prop('multiple') ? [] : '');
        updateTomSelectMaxItems($select, getMaxAdditional(false));
        toggleSponsoredSelectOptions($select, false);
        triggerSelectRefresh($select);
        updateTomSelectRemoveState($select, false, sponsoredValues);
    }

    function normalizeValues(values) {
        if (!values) {
            return [];
        }
        return Array.isArray(values) ? values : [values];
    }

    function setSelectValues($select, values) {
        var element = $select.get(0);
        if (element && element.tomselect) {
            element.tomselect.setValue(normalizeValues(values), true);
            return;
        }
        $select.val(values);
    }

    function toggleSponsoredSelectOptions($select, isYes) {
        $select.find('option').each(function () {
            var $option = $(this);
            if ($option.attr('data-aictw-sponsored') !== '1') {
                return;
            }
            if (isYes) {
                $option.attr('data-aictw-forced', '1');
                // Keep options enabled so selected values submit with the form.
                $option.prop('disabled', false);
            } else {
                $option.removeAttr('data-aictw-forced');
                $option.prop('disabled', false);
            }
        });
    }

    function triggerSelectRefresh($select) {
        $select.trigger('change');
        if ($select.data('select2') || $select.hasClass('select2-hidden-accessible')) {
            $select.trigger('change.select2');
        }
        var element = $select.get(0);
        if (element && element.tomselect) {
            element.tomselect.refreshOptions(false);
        }
    }

    function updateTomSelectRemoveState($select, isYes, sponsoredValues) {
        var element = $select.get(0);
        if (!element || !element.tomselect) {
            return;
        }
        var tomselect = element.tomselect;
        var values = Array.isArray(sponsoredValues) ? sponsoredValues : [];
        values.forEach(function (value) {
            var item = tomselect.getItem(value);
            if (!item) {
                return;
            }
            var removeBtn = item.querySelector('.remove');
            if (!removeBtn) {
                return;
            }
            if (isYes) {
                removeBtn.remove();
            } else {
                removeBtn.style.display = '';
            }
        });
    }

    function updateTomSelectMaxItems($select, maxItems) {
        var element = $select.get(0);
        if (!element || !element.tomselect) {
            return;
        }
        var tomselect = element.tomselect;
        var nextMax = parseInt(maxItems, 10);
        if (isNaN(nextMax) || nextMax <= 0) {
            return;
        }
        tomselect.settings.maxItems = nextMax;
        tomselect.refreshOptions(false);
    }

    function getSponsoredValues($select) {
        var values = [];
        $select.find('option[data-aictw-sponsored="1"]').each(function () {
            values.push($(this).val());
        });
        return values;
    }

    function enforceCheckboxLimit($checkboxes, isYes) {
        var maxAdditional = getMaxAdditional(isYes);
        if (maxAdditional <= 0) {
            return;
        }

        var $selected = $checkboxes.filter(':checked');

        if ($selected.length <= maxAdditional) {
            return;
        }

        $selected.last().prop('checked', false);
    }

    function applyCheckboxState($checkboxes, isYes) {
        $checkboxes.each(function () {
            var $checkbox = $(this);
            var labelText = $checkbox.closest('li, .gchoice, label').text();
            var sponsored = isSponsoredCourse(labelText);

            if (sponsored) {
                $checkbox.attr('data-aictw-sponsored', '1');
            } else {
                $checkbox.removeAttr('data-aictw-sponsored');
            }

            $checkbox.removeAttr('data-aictw-forced');
            $checkbox.prop('disabled', false);
        });

        enforceCheckboxLimit($checkboxes, isYes);
    }

    function applyCourseRules($form) {
        var isYes = sponsorIsYes($form);
        var field = getCourseField($form);
        if (!field) {
            return;
        }

        if (field.type === 'select') {
            applySelectState(field.$el, isYes);
        } else if (field.type === 'checkboxes') {
            applyCheckboxState(field.$el, isYes);
        }

        showMessage($form, isYes);
    }

    function bindTomSelectEvents($form, field) {
        var element = field.$el.get(0);
        if (!element || !element.tomselect) {
            return false;
        }

        if (field.$el.data('aictw-ts-bound')) {
            return true;
        }
        field.$el.data('aictw-ts-bound', true);

        if (!field.$el.data('aictw-ts-reinit') && window.TomSelect) {
            var current = element.tomselect;
            var settings = $.extend(true, {}, current.settings);
            var items = current.items ? current.items.slice() : [];
            var options = current.options || {};
            var baseRenderItem = settings.render && settings.render.item ? settings.render.item : null;

            function isSponsoredValue(value) {
                var match = field.$el.find('option').filter(function () {
                    return $(this).val() === String(value);
                }).first();
                return match.length && match.attr('data-aictw-sponsored') === '1';
            }

            current.destroy();

            settings.render = settings.render || {};
            settings.render.item = function (data, escape) {
                var value = data.value;
                var text = escape(data.text || data.label || value || '');
                if (isSponsoredValue(value)) {
                    return '<div class="item" data-value="' + escape(value) + '">' + text + '</div>';
                }
                if (baseRenderItem) {
                    return baseRenderItem(data, escape);
                }
                return '<div class="item" data-value="' + escape(value) + '">' + text + '</div>';
            };

            settings.backspaceDeletes = false;
            settings.onDelete = function (values) {
                var isYes = sponsorIsYes($form);
                if (!isYes) {
                    return true;
                }
                var toDelete = Array.isArray(values) ? values : [values];
                return !toDelete.some(function (value) {
                    return isSponsoredValue(value);
                });
            };

            var tom = new TomSelect(element, settings);
            Object.keys(options).forEach(function (key) {
                tom.addOption(options[key]);
            });
            tom.refreshOptions(false);
            tom.setValue(items, true);

            field.$el.data('aictw-ts-reinit', true);
            element = field.$el.get(0);
        }

        element.tomselect.on('item_add', function () {
            updateTomSelectRemoveState(field.$el, sponsorIsYes($form), getSponsoredValues(field.$el));
        });
        element.tomselect.on('item_remove', function (value) {
            var isYes = sponsorIsYes($form);
            var sponsoredValues = getSponsoredValues(field.$el);
            updateTomSelectRemoveState(field.$el, isYes, sponsoredValues);
            if (isYes && sponsoredValues.indexOf(value) !== -1) {
                element.tomselect.addItem(value, true);
                updateTomSelectRemoveState(field.$el, true, sponsoredValues);
            }
        });

        return true;
    }

    function ensureTomSelectReady($form, field, attempts) {
        if (bindTomSelectEvents($form, field)) {
            return;
        }
        if (attempts <= 0) {
            return;
        }
        setTimeout(function () {
            ensureTomSelectReady($form, field, attempts - 1);
        }, 200);
    }

    function bindEvents($form) {
        if ($form.data('aictw-sponsor-bound')) {
            return;
        }
        $form.data('aictw-sponsor-bound', true);

        $form.on('change', '#input_' + config.formId + '_' + config.sponsorFieldId + ' input', function () {
            applyCourseRules($form);
        });

        var field = getCourseField($form);
        if (!field) {
            return;
        }
        
        if (field.type === 'select') {
            field.$el.on('change', function () {
                enforceSelectLimit(field.$el, sponsorIsYes($form));
            });
            ensureTomSelectReady($form, field, 10);
        } else if (field.type === 'checkboxes') {
            field.$el.on('change', function () {
                enforceCheckboxLimit(field.$el, sponsorIsYes($form));
            });
        }
    }

    $(document).on('gform_post_render', function (event, formId) {
        if (parseInt(formId, 10) !== parseInt(config.formId, 10)) {
            return;
        }
        var $form = getForm($(document));
        if (!$form) {
            return;
        }
        applyCourseRules($form);
        bindEvents($form);
    });

    $(function () {
        var $form = getForm($(document));
        if (!$form) {
            return;
        }
        applyCourseRules($form);
        bindEvents($form);
    });
})(jQuery);


// jQuery(document).on('gform_post_render', function (event, formId) {

//     if (formId !== 29) return;

//     const sponsorField = 'input[name="input_15"]';
//     const certSelector = '#input_29_25';
//     const messageId = 'cert-limit-msg';

//     // Courses to disable when Yes is selected
//     const disabledCoursesOnYes = [
//         "AI+ Foundation",
//         "AI+ Everyone",
//         "AI+ Executive",
//         "AI+ Prompt Engineer  Level 1",
//         "AI+ Healthcare Foundation"
//     ];

//     function getSponsorValue() {
//         return jQuery(sponsorField + ':checked').val();
//     }

//     function getLimit() {
//         const sponsorVal = jQuery(sponsorField + ':checked').val();
//         return sponsorVal === 'Yes' ? 3 : 1;
//     }

//     function showMessage(limit) {
//         let msg = limit === 3
//             ? 'AI+ Foundation, AI+ Everyone, AI+ Executive, AI+ Prompt Engineer Level 1, and AI+ Healthcare Foundation certification courses will be automatically assigned to you once your profile is approved. <span style="font-weight:bold;">In addition, you can select any 3 more certification courses of your choice.</span>'
//             : 'You can select only 1 certification.';

//         if (!jQuery('#' + messageId).length) {
//             jQuery(certSelector).after(
//                 `<div id="${messageId}" style="color:#cfa935;font-size:13px;margin-top:5px;line-height:14px;"></div>`
//             );
//         }
//         jQuery('#' + messageId).html(msg);
//     }

//     function enforceLimit() {
//         const limit = getLimit();
//         const selected = jQuery(certSelector).val() || [];
//         const sponsorVal = jQuery(sponsorField + ':checked').val();

//         showMessage(limit);

//         jQuery(certSelector + ' option').each(function() {
//             const val = jQuery(this).val();

//             // Disable unselected options if limit reached
//             if (selected.length >= limit && !selected.includes(val)) {
//                 jQuery(this).prop('disabled', true);
//             } else {
//                 jQuery(this).prop('disabled', false);
//             }

//             // Additionally disable specific courses if sponsor = Yes
//             if (sponsorVal === 'Yes' && disabledCoursesOnYes.includes(val)) {
//                 jQuery(this).prop('disabled', true);
//             }
//         });

//         // Refresh Select2 / Chosen UI if needed
//         if (jQuery(certSelector).hasClass('enhanced')) {
//             jQuery(certSelector).trigger('chosen:updated'); // or use .select2() refresh
//         }
//     }

//     // On certification change
//     jQuery(document).on('change', certSelector, enforceLimit);

//     // On Yes / No change
//     jQuery(document).on('change', sponsorField, function () {
//         const sponsorVal = getSponsorValue();
//         let selected = jQuery(certSelector).val() || [];

//         // Always re-enable all options first
//         jQuery(certSelector + ' option').prop('disabled', false);

//         if (sponsorVal === 'No') {

//             // 🔄 Switching to NO → keep only 1 (or clear all)
//             if (selected.length > 0) {
//                 jQuery(certSelector).val([selected[0]]);
//             } else {
//                 jQuery(certSelector).val([]);
//             }

//         } else {
//             // Switching to YES → keep existing selection (max 3 handled later)
//             jQuery(certSelector).val(selected);
//         }
//         // Silent update (no focus issues)
//         jQuery(certSelector)[0].dispatchEvent(
//             new Event('change', { bubbles: true })
//         );

//         // Re-apply limits + disabled logic
//         enforceLimit();
//     });

//     // Initialize on load
//     enforceLimit();

   

// });

// // ✅ Reuse existing disabledCoursesOnYes on submit
// jQuery(document).on('gform_pre_submission', function (event, formId) {

//     if (formId !== 29) return;

//     const sponsorVal = jQuery(sponsorField + ':checked').val();

//     if (sponsorVal === 'Yes') {
//         // Send reused array
//         jQuery('#input_29_40').val(disabledCoursesOnYes.join(', '));
//     } else {
//         jQuery('#input_29_40').val('');
//     }
// });
