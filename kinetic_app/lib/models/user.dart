class User {
  final String id;
  final String name;
  final String email;
  final double? dailyCalories;
  final double? waterTarget;
  final String? goal;
  final double? weight;
  final double? height;

  User({
    required this.id,
    required this.name,
    required this.email,
    this.dailyCalories,
    this.waterTarget,
    this.goal,
    this.weight,
    this.height,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['_id'] ?? '',
      name: json['name'] ?? '',
      email: json['email'] ?? '',
      dailyCalories: json['dailyCalories']?.toDouble(),
      waterTarget: json['waterTarget']?.toDouble(),
      goal: json['goal'],
      weight: json['weight']?.toDouble(),
      height: json['height']?.toDouble(),
    );
  }
}
