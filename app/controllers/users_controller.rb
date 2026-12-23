class UsersController < ApplicationController
  before_action :require_admin

  USER_FIELDS = %i[id first_name last_name email role deleted].freeze

  def index
    respond_to do |format|
      format.html
      format.json do
        users = User.all.order(:id)
        render json: users.as_json(only: USER_FIELDS)
      end
    end
  end

  def show
    respond_to do |format|
      format.html { redirect_to "/users/#{params[:id]}/edit" }
      format.json do
        user = User.find_by(id: params[:id].to_i)
        if user.nil?
          render json: { error: "User not found" }, status: :not_found
        else
          render json: user.as_json(only: USER_FIELDS)
        end
      end
    end
  end

  def new
  end

  def create
    attrs = params.require(:user).permit(:first_name, :last_name, :email, :password, :role, :deleted)
    user = User.new(attrs)
    if user.save
      render json: { id: user.id }, status: :created
    else
      render json: { error: user.errors.full_messages.to_sentence }, status: :unprocessable_content
    end
  end

  def edit
    respond_to do |format|
      format.html
      format.json do
        user = User.find_by(id: params[:id].to_i)
        if user.nil?
          render json: { error: "User not found" }, status: :not_found
        else
          render json: user.as_json(only: USER_FIELDS)
        end
      end
    end
  end

  def update
    attrs = params.require(:user).permit(:first_name, :last_name, :email, :password, :role, :deleted)
    attrs.delete(:password) if attrs[:password].blank?

    user_id = params[:id].to_i
    user = User.find_by(id: user_id)
    if user.nil?
      render json: { error: "User not found" }, status: :not_found
      return
    end

    new_role = attrs[:role]

    if current_user.admin? && user.id == current_user.id && attrs.key?(:role) && new_role != "admin"
      render json: { error: "You cannot remove admin role from yourself" }, status: :bad_request
      return
    end

    if user.id == current_user.id && attrs.key?(:deleted) && ActiveModel::Type::Boolean.new.cast(attrs[:deleted])
      render json: { error: "You cannot mark yourself as deleted" }, status: :bad_request
      return
    end

    updated = user.update(attrs)

    if updated
      bypass_sign_in(user) if user.id == current_user.id
      render json: { id: user.id }, status: :ok
    else
      render json: { error: user.errors.full_messages.to_sentence }, status: :unprocessable_content
    end
  end
end
