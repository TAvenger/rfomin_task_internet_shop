class User < ApplicationRecord
  devise :database_authenticatable, :registerable, :recoverable,
    :rememberable, :validatable

  ROLES = %w[admin user].freeze

  has_many :orders, dependent: :restrict_with_error

  validates :first_name, :last_name, presence: true
  validates :role, inclusion: { in: ROLES }

  def admin?
    role == "admin"
  end
end
