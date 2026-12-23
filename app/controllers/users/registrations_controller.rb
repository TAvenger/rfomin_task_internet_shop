class Users::RegistrationsController < Devise::RegistrationsController
  def destroy
    if resource.admin?
      redirect_to edit_user_registration_path, alert: "Administrators cannot cancel their own account."
      return
    end

    resource.update_attribute(:deleted, true)
    Devise.sign_out_all_scopes ? sign_out : sign_out(resource_name)
    set_flash_message! :notice, :destroyed
    yield resource if block_given?
    respond_with_navigational(resource) do
      redirect_to after_sign_out_path_for(resource_name), status: Devise.responder.redirect_status
    end
  end
end
