/******/ (function() { // webpackBootstrap
/******/ 	/************************************************************************/
!function() {
var $ = jQuery;
var __ = mewz.i18n.__;
var a = {
  init: function init() {
    a.$manageStock = $('#mewz_wcas_manage_stock');
    a.$form = a.$manageStock.closest('form');
    a.hooks();
  },
  hooks: function hooks() {
    a.$manageStock.on('change', a.toggleManageStock);
    setTimeout(a.toggleManageStock);

    if (a.$form.attr('id') === 'addtag') {
      // WP uses the same "click" hook, and it works for submitting with "enter" too
      a.$form.find('#submit').on('click', a.clearAddFieldValues);
    }
  },
  toggleManageStock: function toggleManageStock() {
    $('.mewz-wcas-attribute-fields').toggleClass('show', a.$manageStock.prop('checked'));
  },
  clearAddFieldValues: function clearAddFieldValues() {
    var $fields = $('.mewz-wcas-attribute-fields');
    if (!$fields.length) return;
    setTimeout(function () {
      if (a.$form.find('.form-invalid').length) {
        return;
      }

      a.$manageStock.prop('checked', false);
      $fields.removeClass('show');
      $fields.find('input').val('');
    });
  },
  addAttributesTableStockColumn: function addAttributesTableStockColumn() {
    if (!window.hasOwnProperty('mewz_wcas_attributes_table_stock')) {
      return;
    }

    var stocks = window.mewz_wcas_attributes_table_stock;
    var $headRow = a.$attributesTable.find('> thead > tr');
    var $th = $headRow.find('th:first-child').clone().text(__('Stock', 'woocommerce-attribute-stock'));
    $headRow.find('th:nth-child(2)').after($th);
    a.$attributesTable.find('> tbody > tr').each(function () {
      var $tr = $(this);
      var attrId = parseInt($tr.find('.edit a').attr('href').match(/&edit=(\d+)/)[1]);
      $tr.find('td:nth-child(2)').after($('<td/>').html(stocks[attrId]));
    });
  }
}; // add stock column to attributes table as early as possible

if (window.hasOwnProperty('mewz_wcas_attributes_table_stock')) {
  a.$attributesTable = $('.attributes-table');

  if (a.$attributesTable.length) {
    a.addAttributesTableStockColumn();
  }
}

jQuery(a.init);
}();
!function() {
// extracted by mini-css-extract-plugin
}();
/******/ })()
;