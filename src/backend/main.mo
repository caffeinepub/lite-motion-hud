import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Runtime "mo:core/Runtime";

actor {
  type WidgetType = {
    #cpu;
    #network;
    #pulse;
    #memory;
    #custom;
  };

  type Widget = {
    name : Text;
    widgetType : WidgetType;
    value : Text;
  };

  module Widget {
    public func compareByType(w1 : Widget, w2 : Widget) : Order.Order {
      switch (Text.compare(w1.name, w2.name)) {
        case (#equal) { compareWidgetTypes(w1.widgetType, w2.widgetType) };
        case (order) { order };
      };
    };

    func compareWidgetTypes(typeA : WidgetType, typeB : WidgetType) : Order.Order {
      switch (typeA, typeB) {
        case (#cpu, #cpu) { #equal };
        case (#network, #network) { #equal };
        case (#pulse, #pulse) { #equal };
        case (#memory, #memory) { #equal };
        case (#custom, #custom) { #equal };
        case (#cpu, _) { #less };
        case (#network, #cpu) { #greater };
        case (#network, _) { #less };
        case (#pulse, #custom) { #less };
        case (#pulse, _) { #greater };
        case (#memory, #custom) { #less };
        case (#memory, _) { #greater };
        case (#custom, _) { #greater };
      };
    };
  };

  let systemLogs = List.empty<Text>();
  let widgets = List.empty<Widget>();

  public shared ({ caller }) func addWidget(widget : Widget) : async () {
    if (widgets.any(func(existing) { Text.equal(existing.name, widget.name) })) {
      Runtime.trap("Widget already exists");
    };
    widgets.add(widget);
  };

  public shared ({ caller }) func removeWidget(name : Text) : async () {
    let filteredWidgets = widgets.filter(func(widget) { not Text.equal(widget.name, name) });
    widgets.clear();
    widgets.addAll(filteredWidgets.values());
  };

  public shared ({ caller }) func addSystemLog(log : Text) : async () {
    systemLogs.add(log);
  };

  public query ({ caller }) func getWidgets() : async [Widget] {
    widgets.toArray().sort(Widget.compareByType);
  };

  public query ({ caller }) func getSystemLogs() : async [Text] {
    systemLogs.toArray();
  };
};
