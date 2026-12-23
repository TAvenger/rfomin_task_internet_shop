class ApplicationController < ActionController::Base
  # Only allow modern browsers supporting webp images, web push, badges, import maps, CSS nesting, and CSS :has.
  allow_browser versions: :modern

  before_action :authenticate_user!
  before_action :configure_permitted_parameters, if: :devise_controller?

  protected

  def configure_permitted_parameters
    devise_parameter_sanitizer.permit(:sign_up, keys: [ :first_name, :last_name ])
    devise_parameter_sanitizer.permit(:account_update, keys: [ :first_name, :last_name ])
  end

  def require_admin
    if !current_user.admin?
      error_message = "You don't have required permissions"
      respond_to do |format|
        format.html { redirect_to root_path, alert: error_message }
        format.json { render json: { error: error_message }, status: :forbidden }
      end
    end
  end
end
