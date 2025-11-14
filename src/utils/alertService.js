// src/utils/alertService.js
// Global alert service that can be used anywhere in the app

class AlertService {
  constructor() {
    this.toastHandler = null;
    this.confirmHandler = null;
  }

  setHandlers(handlers) {
    this.toastHandler = handlers.toast;
    this.confirmHandler = handlers.confirm;
  }

  showInfo(message) {
    if (this.toastHandler?.showInfo) {
      this.toastHandler.showInfo(message);
    }
  }

  showSuccess(message) {
    if (this.toastHandler?.showSuccess) {
      this.toastHandler.showSuccess(message);
    }
  }

  showError(message) {
    if (this.toastHandler?.showError) {
      this.toastHandler.showError(message);
    }
  }

  showWarning(message) {
    if (this.toastHandler?.showWarning) {
      this.toastHandler.showWarning(message);
    }
  }

  async showConfirm(options) {
    if (this.confirmHandler?.showConfirm) {
      return await this.confirmHandler.showConfirm(options);
    }
    // eslint-disable-next-line no-restricted-globals
    return confirm(options.message || 'Are you sure?');
  }
}

const alertService = new AlertService();
export default alertService;
