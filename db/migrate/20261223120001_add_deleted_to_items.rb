class AddDeletedToItems < ActiveRecord::Migration[8.1]
  def change
    add_column :items, :deleted, :boolean, null: false, default: false
  end
end
