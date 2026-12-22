class ItemsController < ApplicationController
  def index
    respond_to do |format|
      format.html
      format.json do
        items = Item.search(params[:q]).order(:name)
        render json: items.as_json(only: %i[id name description price])
      end
    end
  end
end
