# frozen_string_literal: true

class HomeController < ApplicationController
  def index
    @google_maps_api_key = ENV.fetch("GOOGLE_MAPS_API_KEY", "")
    @maps_configured = @google_maps_api_key.present?
  end
end
