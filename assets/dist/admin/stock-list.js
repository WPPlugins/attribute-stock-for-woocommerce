/******/ (function() { // webpackBootstrap
/******/ 	/************************************************************************/
!function() {
"use strict";

// CONCATENATED MODULE: ./admin/stock-list/modules/header-actions.js
var $ = jQuery;
var headerActions = window.mewz_wcas_header_actions || {};
var $importFileInput;
function load() {
  var $actions = $(headerActions.html);
  $actions.insertAfter('.wrap > .page-title-action');
  $('#mewz-wcas-import-button').on('click', handleImportAction);
}

function handleImportAction() {
  var $button = $(this);

  if (!$importFileInput) {
    var $form = $("<form action=\"".concat($button.data('action'), "\" method=\"post\" enctype=\"multipart/form-data\" style=\"display: none;\"></form>"));
    $importFileInput = $('<input type="file" name="import_file" />');
    $importFileInput.on('change', function () {
      return $form.submit();
    });
    $('body').append($form.append($importFileInput));
  }

  $importFileInput[0].click();
}
// CONCATENATED MODULE: ./admin/stock-list/modules/filters.js
var filters_$ = jQuery;
var attrData = window.mewz_wcas_attribute_options || {};
var $attrFilter, $termFilter;
function filters_load() {
  $attrFilter = filters_$('#filter_attribute');
  $termFilter = filters_$('#filter_term');
  $attrFilter.on('change', populateTermOptions);
}

function populateTermOptions() {
  var attrId = +$attrFilter.val();
  $termFilter.find('option:not([value=""])').remove();
  $termFilter.append(getTermOptions(attrId));
  $termFilter.val('');
}

function getTermOptions(attributeId) {
  if (!attrData.hasOwnProperty(attributeId)) {
    return [];
  }

  var options = [];
  var terms = attrData[attributeId].terms;

  for (var i = 0; i < terms.length; i++) {
    options.push(filters_$('<option/>', {
      value: terms[i][0],
      text: terms[i][1]
    }));
  }

  return options;
}
// CONCATENATED MODULE: ./admin/stock-list/modules/inline-edit.js
var inline_edit_$ = jQuery;
var _window$mewz_wcas_sto = window.mewz_wcas_stock_list_data,
    rest_url = _window$mewz_wcas_sto.rest_url,
    rest_nonce = _window$mewz_wcas_sto.rest_nonce;
var qtyInputPlaceholder = 0 .toLocaleString(undefined, {
  minimumFractionDigits: 2
});
var localeStringParams = {
  maximumSignificantDigits: 20,
  maximumFractionDigits: 20
};
var $table;
function inline_edit_load() {
  $table = inline_edit_$('#the-list');
  $table.on('click', '.inline-edit-quantity', inlineEditQuantity);
}

function inlineEditQuantity(e) {
  var $button = inline_edit_$(this);
  var $td = $button.closest('td');
  var currentQty = +$button.data('value');
  var $input = makeInput('number', currentQty);
  $td.append($input);
  $input.select();
  $td.addClass('inline-editing');
  $input.on('blur', handleUpdateStock);
  $input.on('keydown', function (e) {
    if (e.key === 'Escape') {
      $input.remove();
      $td.removeClass('inline-editing');
    } else if (e.key === 'Enter') {
      e.preventDefault();
      $input.off('blur', handleUpdateStock);
      handleUpdateStock();
    } else if (e.key === 'Tab') {
      var $tr = $td.parent('tr');
      var $nextButton;

      if (e.shiftKey) {
        $nextButton = $tr.prev('tr').find('.inline-edit-quantity');

        if (!$nextButton.length) {
          $nextButton = $tr.siblings('tr:last-of-type').find('.inline-edit-quantity');
        }
      } else {
        $nextButton = $tr.next('tr').find('.inline-edit-quantity');

        if (!$nextButton.length) {
          $nextButton = $tr.siblings('tr:first-of-type').find('.inline-edit-quantity');
        }
      }

      if ($nextButton.length) {
        e.preventDefault();
        $nextButton.click();
      }
    }
  });
  var $stockQuantity, origStockQtyHtml;

  function handleUpdateStock() {
    var newQty = +$input.val();
    $input.remove();
    $td.removeClass('inline-editing');

    if (newQty === currentQty) {
      return;
    }

    $stockQuantity = $td.find('.stock-quantity');
    origStockQtyHtml = $stockQuantity.html();
    $td.addClass('inline-edit-pending');
    $stockQuantity.text(newQty.toLocaleString(undefined, localeStringParams));
    ajaxUpdateStock($button.data('stock-id'), {
      quantity: newQty
    }).done(onSuccess).error(onError).always(function () {
      return $td.removeClass('inline-edit-pending');
    });
  }

  function onSuccess(changes) {
    if (!changes || !('quantity' in changes) || !('formatted_quantity' in changes)) {
      return onError();
    }

    $td.find('.stock-quantity').replaceWith(changes.formatted_quantity);
    $button.data('value', changes.quantity);
  }

  function onError() {
    $stockQuantity.html(origStockQtyHtml);
  }
}

function makeInput(type, value) {
  return inline_edit_$('<input/>', {
    type: type,
    value: value,
    class: 'inline-edit-input',
    step: 'any',
    placeholder: qtyInputPlaceholder
  });
}

function ajaxUpdateStock(stockId, data) {
  return inline_edit_$.ajax({
    url: rest_url + '/stock/' + stockId,
    method: 'POST',
    data: data,
    beforeSend: function beforeSend(xhr) {
      xhr.setRequestHeader('X-WP-Nonce', rest_nonce);
    }
  });
}
// CONCATENATED MODULE: ./admin/stock-list/index.js



jQuery(function () {
  load();
  filters_load();
  inline_edit_load();
});
}();
!function() {
// extracted by mini-css-extract-plugin
}();
/******/ })()
;