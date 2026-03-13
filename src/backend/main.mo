import Text "mo:core/Text";
import Set "mo:core/Set";
import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

actor {
  type Sticker = {
    id : Text;
    name : Text;
    category : Text;
    emoji : Text;
  };

  let stickers = [
    // Animals
    { id = "1"; name = "Cat"; category = "Animals"; emoji = "🐱" },
    { id = "2"; name = "Dog"; category = "Animals"; emoji = "🐶" },
    { id = "3"; name = "Panda"; category = "Animals"; emoji = "🐼" },
    // Food
    { id = "4"; name = "Pizza"; category = "Food"; emoji = "🍕" },
    { id = "5"; name = "Burger"; category = "Food"; emoji = "🍔" },
    { id = "6"; name = "Donut"; category = "Food"; emoji = "🍩" },
    // Expressions
    { id = "7"; name = "Smile"; category = "Expressions"; emoji = "😊" },
    { id = "8"; name = "Wink"; category = "Expressions"; emoji = "😉" },
    { id = "9"; name = "Heart Eyes"; category = "Expressions"; emoji = "😍" },
    // Nature
    { id = "10"; name = "Sun"; category = "Nature"; emoji = "🌞" },
    { id = "11"; name = "Rainbow"; category = "Nature"; emoji = "🌈" },
    { id = "12"; name = "Flower"; category = "Nature"; emoji = "🌸" },
    // Fantasy
    { id = "13"; name = "Unicorn"; category = "Fantasy"; emoji = "🦄" },
    { id = "14"; name = "Magic Wand"; category = "Fantasy"; emoji = "🪄" },
    { id = "15"; name = "Crystal Ball"; category = "Fantasy"; emoji = "🔮" },
  ];

  // Persistent map of user favorites (principal -> set of sticker IDs)
  let userFavorites = Map.empty<Principal, Set.Set<Text>>();

  // Returns all stickers
  public query ({ caller }) func getStickers() : async [Sticker] {
    stickers;
  };

  // Returns the calling principal's favorite sticker IDs
  public query ({ caller }) func getFavorites() : async [Text] {
    switch (userFavorites.get(caller)) {
      case (null) { [] };
      case (?favorites) { favorites.values().toArray() };
    };
  };

  // Toggles a sticker as favorite for the caller, returns new state (true = now favorited)
  public shared ({ caller }) func toggleFavorite(stickerId : Text) : async Bool {
    let favorites = switch (userFavorites.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?fav) { fav };
    };

    if (favorites.contains(stickerId)) {
      favorites.remove(stickerId);
      userFavorites.add(caller, favorites);
      false;
    } else {
      favorites.add(stickerId);
      userFavorites.add(caller, favorites);
      true;
    };
  };

  // Returns total number of unique favorites across all users
  public query ({ caller }) func getFavoriteCount() : async Nat {
    userFavorites.values().map<Set.Set<Text>, Nat>(func(favs) { favs.size() }).foldLeft(0, Nat.add);
  };
};
