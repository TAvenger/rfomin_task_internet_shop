class ItemsController < ApplicationController
  before_action :require_admin, only: [ :show, :edit, :update, :new, :create ]

  def index
    respond_to do |format|
      format.html { redirect_to root_path }
      format.json do
        items = nil
        if current_user.admin?
          items = Item.search(params[:q]).order(:name)
        else
          items = Item.visible.search(params[:q]).order(:name)
        end
        render json: items.as_json(only: %i[id name description price deleted])
      end
    end
  end

  def edit
    respond_to do |format|
      format.html
      format.json do
        item = Item.find_by(id: params[:id].to_i)
        if item.nil?
          render json: { error: "Item not found" }, status: :not_found
        else
          render json: item.as_json(only: %i[id name description price deleted])
        end
      end
    end
  end

  def show
    respond_to do |format|
      format.html { redirect_to "/items/#{params[:id]}/edit" }
      format.json do
        item = Item.find_by(id: params[:id].to_i)
        if item.nil?
          render json: { error: "Item not found" }, status: :not_found
        else
          render json: item.as_json(only: %i[id name description price deleted])
        end
      end
    end
  end

  def update
    attrs = params.require(:item).permit(:name, :description, :price, :deleted)

    item = Item.find_by(id: params[:id].to_i)
    if item.nil?
      render json: { error: "Item not found" }, status: :not_found
      return
    end

    updated = item.update(attrs)
    if updated
      render json: { id: item.id }, status: :ok
    else
      render json: { error: item.errors.full_messages.to_sentence }, status: :unprocessable_content
    end
  end

  def new
  end

  def create
    item = Item.new(params.require(:item).permit(:name, :description, :price, :deleted))
    if item.save
      render json: { id: item.id }, status: :created
    else
      render json: { error: item.errors.full_messages.to_sentence }, status: :unprocessable_content
    end
  end
end
