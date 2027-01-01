Pod::Spec.new do |s|
  s.name = 'LibraryArtwork'
  s.version = '1.0.0'
  s.summary = 'Reads embedded audio artwork through AVFoundation.'
  s.description = s.summary
  s.license = { :type => 'MIT' }
  s.author = 'VYRA'
  s.homepage = 'https://github.com/expo/expo'
  s.source = { :git => 'https://github.com/expo/expo.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
