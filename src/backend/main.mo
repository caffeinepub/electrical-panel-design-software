import Map "mo:core/Map";
import Text "mo:core/Text";
import Array "mo:core/Array";
import List "mo:core/List";
import Nat32 "mo:core/Nat32";
import Nat64 "mo:core/Nat64";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type Role = {
    #admin;
    #staff;
  };

  public type User = {
    userId : Principal;
    username : Text;
    role : Role;
  };

  module User {
    public func compare(u1 : User, u2 : User) : Order.Order {
      Principal.compare(u1.userId, u2.userId);
    };
  };

  type ProjectId = Nat32;
  var nextProjectId : Nat32 = 1;

  public type Project = {
    id : ProjectId;
    name : Text;
    owner : Principal;
    createdAt : Int;
    modifiedAt : Int;
    gstRate : Nat64; // stored as percentage (e.g. 10% GST rate = 10)
  };

  module Project {
    public func compare(p1 : Project, p2 : Project) : Order.Order {
      Nat32.compare(p1.id, p2.id);
    };

    public func compareByName(p1 : Project, p2 : Project) : Order.Order {
      switch (Text.compare(p1.name, p2.name)) {
        case (#equal) { Nat32.compare(p1.id, p2.id) };
        case (order) { order };
      };
    };
  };

  public type ProjectInput = {
    name : Text;
    gstRate : Nat64;
  };

  public type IecRating = {
    value : Nat32;
    unit : { #amp };
  };

  public type Size = {
    value : Nat32;
    unit : { #mm };
  };

  public type ComponentType = {
    #mccb : { rating : IecRating };
    #mcb : { rating : IecRating };
    #contactor : { rating : IecRating };
    #relay : { rating : IecRating };
    #busbar : { size : Size };
  };

  public type ProjectComponent = {
    projectId : ProjectId;
    componentType : ComponentType;
    quantity : Nat32;
    unitCost : Nat64;
  };

  module ProjectComponent {
    public func compareByCost(a : ProjectComponent, b : ProjectComponent) : Order.Order {
      Nat64.compare(a.unitCost, b.unitCost);
    };

    public func compareByQuantity(a : ProjectComponent, b : ProjectComponent) : Order.Order {
      Nat32.compare(a.quantity, b.quantity);
    };
  };

  public type ProjectComponentInput = {
    projectId : ProjectId;
    componentType : ComponentType;
    quantity : Nat32;
    unitCost : Nat64;
  };

  public type BusbarSize = {
    rating : IecRating;
    size : Size;
  };

  public type BusbarCalculationResult = {
    totalLoad : IecRating;
    recommendedBusbarSize : BusbarSize;
    validBusbars : [BusbarSize];
    isValid : Bool;
  };

  public type MaterialListItem = {
    component : ComponentType;
    quantity : Nat32;
    unitCost : Nat64;
    totalCost : Nat64;
  };

  public type ProjectCosts = {
    componentTotal : Nat64;
    laborCost : Nat64;
    markup : Nat64;
    totalCost : Nat64;
    gstAmount : Nat64;
    grandTotal : Nat64;
  };

  public type QuotationMetadata = {
    lastCreatedTimestamp : ?Int;
    reference : ?Text;
  };

  public type ClientDetails = {
    name : Text;
    address : Text;
    phone : Text;
    email : Text;
  };

  // CAD Types
  public type CadPoint = {
    x : Float;
    y : Float;
  };

  public type CadEntity = {
    #line : {
      start : CadPoint;
      end : CadPoint;
      layer : Text;
    };
    #rectangle : {
      topLeft : CadPoint;
      bottomRight : CadPoint;
      layer : Text;
    };
    #circle : {
      center : CadPoint;
      radius : Float;
      layer : Text;
    };
  };

  public type CadLayer = {
    name : Text;
    color : Text;
    visible : Bool;
  };

  public type CadData = {
    entities : [CadEntity];
    layers : [CadLayer];
    gridSize : Float;
    snapping : Bool;
  };

  public type ProjectEntityChange = {
    #add : CadEntity;
    #update : { original : CadEntity; updated : CadEntity };
    #delete : CadEntity;
  };

  let backendProjects = Map.empty<ProjectId, Project>();
  let backendUsers = Map.empty<Principal, Role>();
  let components = Map.empty<Nat32, ProjectComponent>();
  let costs = Map.empty<ProjectId, ProjectCosts>();
  let quotations = Map.empty<ProjectId, QuotationMetadata>();
  let clientDetailsMap = Map.empty<ProjectId, ClientDetails>();
  let cadDataMap = Map.empty<ProjectId, CadData>();

  let validBusbars = [
    { rating = { value = 10; unit = #amp }; size = { value = 4; unit = #mm } },
    { rating = { value = 20; unit = #amp }; size = { value = 6; unit = #mm } },
    { rating = { value = 55; unit = #amp }; size = { value = 10; unit = #mm } },
    { rating = { value = 70; unit = #amp }; size = { value = 16; unit = #mm } },
    { rating = { value = 100; unit = #amp }; size = { value = 25; unit = #mm } },
    { rating = { value = 150; unit = #amp }; size = { value = 35; unit = #mm } },
    { rating = { value = 199; unit = #amp }; size = { value = 50; unit = #mm } },
    { rating = { value = 239; unit = #amp }; size = { value = 70; unit = #mm } },
  ];

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to check if user is admin or staff
  func isAdminOrStaff(caller : Principal) : Bool {
    AccessControl.hasPermission(accessControlState, caller, #user);
  };

  // Helper function to check if user is admin
  func isAdminUser(caller : Principal) : Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  // Helper function to check project access (admin sees all, staff sees only owned)
  func canAccessProject(caller : Principal, project : Project) : Bool {
    if (isAdminUser(caller)) {
      return true;
    };
    project.owner == caller;
  };

  public query ({ caller }) func getCallerUserProfile() : async ?User {
    if (not isAdminOrStaff(caller)) {
      return null;
    };

    let role = if (isAdminUser(caller)) {
      #admin;
    } else {
      #staff;
    };

    ?{
      userId = caller;
      username = caller.toText();
      role;
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(_ : User) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?User {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };

    if (caller != user and not isAdminUser(caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };

    let role = if (isAdminUser(user)) {
      #admin;
    } else {
      #staff;
    };

    ?{
      userId = user;
      username = user.toText();
      role;
    };
  };

  public shared ({ caller }) func createProject(input : ProjectInput) : async Project {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can create projects");
    };

    let project = {
      id = nextProjectId;
      name = input.name;
      owner = caller;
      createdAt = Time.now();
      modifiedAt = Time.now();
      gstRate = input.gstRate;
    };

    backendProjects.add(nextProjectId, project);
    nextProjectId += 1;

    // Initialize empty CAD data for the new project
    let emptyCadData : CadData = {
      entities = [];
      layers = [];
      gridSize = 10.0;
      snapping = false;
    };
    cadDataMap.add(project.id, emptyCadData);
    project;
  };

  public query ({ caller }) func getProjects(userId : Principal) : async [Project] {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view projects");
    };

    let allProjects = backendProjects.values().toArray();

    // Admins can view projects for any user
    if (isAdminUser(caller)) {
      let filtered = allProjects.filter(func(p) { p.owner == userId });
      return filtered.sort();
    };

    // Staff can only view their own projects
    if (caller != userId) {
      Runtime.trap("Unauthorized: Staff can only view their own projects");
    };

    let filtered = allProjects.filter(func(p) { p.owner == caller });
    filtered.sort();
  };

  public query ({ caller }) func getComponentsByProject(projectId : ProjectId) : async [ProjectComponent] {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view components");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    let componentIter = components.values();
    let filtered = componentIter.toArray().filter(
      func(c) { c.projectId == projectId }
    );
    filtered;
  };

  public shared ({ caller }) func addComponent(input : ProjectComponentInput) : async ProjectComponent {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can add components");
    };

    // Verify project exists and caller has access
    switch (backendProjects.get(input.projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot modify this project");
        };
      };
    };

    let component = {
      projectId = input.projectId;
      componentType = input.componentType;
      quantity = input.quantity;
      unitCost = input.unitCost;
    };

    // Generate a unique component ID (simplified)
    let componentId = Nat32.fromNat(components.size());
    components.add(componentId, component);

    component;
  };

  public query ({ caller }) func getProjectById(projectId : ProjectId) : async Project {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view projects");
    };

    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
        project;
      };
    };
  };

  public query ({ caller }) func getMaterialList(projectId : ProjectId) : async [MaterialListItem] {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view material lists");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    let projectComponents = components.values().toArray().filter(
      func(c) { c.projectId == projectId }
    );

    projectComponents.map<ProjectComponent, MaterialListItem>(
      func(c) {
        {
          component = c.componentType;
          quantity = c.quantity;
          unitCost = c.unitCost;
          totalCost = Nat64.fromNat(c.quantity.toNat()) * c.unitCost;
        };
      }
    );
  };

  public query ({ caller }) func getProjectCost(projectId : ProjectId) : async ProjectCosts {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view project costs");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    switch (costs.get(projectId)) {
      case (?cost) { cost };
      case (null) {
        // Calculate default costs
        let projectComponents = components.values().toArray().filter(
          func(c) { c.projectId == projectId }
        );

        var componentTotal : Nat64 = 0;
        for (c in projectComponents.vals()) {
          componentTotal += Nat64.fromNat(c.quantity.toNat()) * c.unitCost;
        };

        // Fetch the project GST rate
        let gstRate : Nat64 = switch (backendProjects.get(projectId)) {
          case (?project) { project.gstRate };
          case (null) { Nat64.fromNat(10) }; // default GST rate (10%) if not found
        };

        {
          componentTotal;
          laborCost = 0;
          markup = 0;
          totalCost = componentTotal;
          gstAmount = (componentTotal * gstRate) / 100;
          grandTotal = componentTotal + ((componentTotal * gstRate) / 100);
        };
      };
    };
  };

  public shared ({ caller }) func updateQuotationMetadata(projectId : ProjectId, reference : ?Text) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can update quotation metadata");
    };

    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot modify this project");
        };
      };
    };

    let newMetadata : QuotationMetadata = {
      lastCreatedTimestamp = ?Time.now();
      reference;
    };

    quotations.add(projectId, newMetadata);
  };

  public query ({ caller }) func getQuotationMetadata(projectId : ProjectId) : async ?QuotationMetadata {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view quotation metadata");
    };

    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    quotations.get(projectId);
  };

  // Client Details management
  public shared ({ caller }) func saveClientDetails(projectId : ProjectId, details : ClientDetails) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can save client details");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot modify this project");
        };
      };
    };

    // Save/Update Client Details
    clientDetailsMap.add(projectId, details);
  };

  public query ({ caller }) func getClientDetails(projectId : ProjectId) : async ?ClientDetails {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view client details");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    clientDetailsMap.get(projectId);
  };

  // Admin-only: List all users
  public query ({ caller }) func listUsers() : async [User] {
    if (not isAdminUser(caller)) {
      Runtime.trap("Unauthorized: Only admins can list users");
    };

    let userList = List.empty<User>();
    for ((principal, role) in backendUsers.entries()) {
      let user = {
        userId = principal;
        username = principal.toText();
        role;
      };
      userList.add(user);
    };
    userList.toArray();
  };

  // Admin-only: Assign role to user (maps to AccessControl)
  public shared ({ caller }) func assignUserRole(user : Principal, role : Role) : async () {
    if (not isAdminUser(caller)) {
      Runtime.trap("Unauthorized: Only admins can assign roles");
    };

    // Map custom role to AccessControl role
    let accessControlRole = switch (role) {
      case (#admin) { #admin };
      case (#staff) { #user };
    };

    AccessControl.assignRole(accessControlState, caller, user, accessControlRole);
    backendUsers.add(user, role);
  };

  // CAD Methods
  public shared ({ caller }) func saveCadData(projectId : ProjectId, cadData : CadData) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can save CAD data");
    };

    // Verify project exists and caller has access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot modify this project");
        };
      };
    };

    cadDataMap.add(projectId, cadData);
  };

  public query ({ caller }) func getCadData(projectId : ProjectId) : async ?CadData {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can view CAD data");
    };

    // Verify project access
    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot access this project");
        };
      };
    };

    cadDataMap.get(projectId);
  };

  public shared ({ caller }) func applyEntityChange(projectId : ProjectId, changes : [ProjectEntityChange]) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can perform entity changes");
    };

    switch (backendProjects.get(projectId)) {
      case (null) { Runtime.trap("Project not found") };
      case (?project) {
        if (not canAccessProject(caller, project)) {
          Runtime.trap("Unauthorized: Cannot modify this project");
        };
      };
    };

    switch (cadDataMap.get(projectId)) {
      case (null) { Runtime.trap("CAD data not found") };
      case (?currentData) {
        var newEntities = List.fromArray<CadEntity>(currentData.entities);

        for (change in changes.values()) {
          switch (change) {
            case (#add(entity)) {
              newEntities.add(entity);
            };
            case (#update { original; updated }) {
              let filtered = newEntities.toArray().filter(func(e) { not entitiesEqual(e, original) });
              newEntities := List.fromArray(filtered);
              newEntities.add(updated);
            };
            case (#delete(entity)) {
              let filtered = newEntities.toArray().filter(func(e) { not entitiesEqual(e, entity) });
              newEntities := List.fromArray(filtered);
            };
          };
        };

        let updatedData : CadData = {
          entities = newEntities.toArray();
          layers = currentData.layers;
          gridSize = currentData.gridSize;
          snapping = currentData.snapping;
        };

        cadDataMap.add(projectId, updatedData);
      };
    };
  };

  public query ({ caller }) func persistProjectEditorState(projectId : ProjectId) : async () {
    if (not isAdminOrStaff(caller)) {
      Runtime.trap("Unauthorized: Only authenticated users can persist editor state");
    };

    if (not backendProjects.containsKey(projectId)) {
      Runtime.trap("Project not found");
    };
  };

  func pointsEqual(p1 : CadPoint, p2 : CadPoint) : Bool {
    p1.x == p2.x and p1.y == p2.y
  };

  func entitiesEqual(e1 : CadEntity, e2 : CadEntity) : Bool {
    switch (e1, e2) {
      case (#line(a), #line(b)) {
        pointsEqual(a.start, b.start) and pointsEqual(a.end, b.end) and (a.layer == b.layer)
      };
      case (#rectangle(a), #rectangle(b)) {
        pointsEqual(a.topLeft, b.topLeft) and pointsEqual(a.bottomRight, b.bottomRight) and (a.layer == b.layer)
      };
      case (#circle(a), #circle(b)) {
        pointsEqual(a.center, b.center) and a.radius == b.radius and (a.layer == b.layer)
      };
      case (_) { false };
    };
  };
};
