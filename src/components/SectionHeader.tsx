import { motion } from "framer-motion";

interface SectionHeaderProps {
  label?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
}

const SectionHeader = ({
  label,
  title,
  description,
  align = "center",
}: SectionHeaderProps) => {
  const alignmentClasses = align === "center" ? "text-center mx-auto" : "text-left";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
      className={`max-w-2xl ${alignmentClasses}`}
    >
      {label && (
        <p className="category-label mb-4">{label}</p>
      )}
      
      <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl mb-4">
        {title}
      </h2>

      {align === "center" && (
        <div className="divider-elegant my-6" />
      )}

      {description && (
        <p className="text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
};

export default SectionHeader;
