class AddUniquenessToItemsNames < ActiveRecord::Migration[8.1]
  def change
    remove_index :items, :name
    add_index :items, :name, unique: true
  end
end
