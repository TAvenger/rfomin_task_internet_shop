class Item < ApplicationRecord
  has_many :orders_descriptions, dependent: :restrict_with_error

  validates :name, presence: true
  validates :price, presence: true, numericality: { greater_than_or_equal_to: 0 }

  scope :search, ->(query) {
    query.present? ? where("name ILIKE :q OR description ILIKE :q", q: "%#{sanitize_sql_like(query)}%") : all
  }
end
